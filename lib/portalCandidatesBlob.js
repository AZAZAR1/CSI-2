// Candidate storage v3.4.2: private reads and metadata-pinned conditional writes.
import crypto from "crypto";
import { get, head, put, BlobPreconditionFailedError } from "@vercel/blob";

const BLOB_KEY = "portal/candidates.json";
const options = () => {
  const token = String(process.env.PORTAL_PRIVATE_BLOB_TOKEN || "").trim();
  if (!token) throw new Error("Missing PORTAL_PRIVATE_BLOB_TOKEN");
  return { access: "private", token };
};
export function adminGuard(req) {
  const expected = String(process.env.PORTAL_ADMIN_KEY || "").trim();
  const got = String(req.headers["x-admin-key"] || "").trim();
  if (!expected) return { ok: false, status: 500, error: "Admin authentication is not configured" };
  const a = Buffer.from(got), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return { ok: false, status: 401, error: "Unauthorized" };
  return { ok: true };
}
export function generateTokenHex(bytes = 16) { return crypto.randomBytes(bytes).toString("hex"); }
export function isExpired(expiresAt) {
  const t = Date.parse(expiresAt || "");
  return !Number.isFinite(t) || Date.now() >= t;
}
export function isActiveCandidate(candidate) {
  return !!candidate && !candidate.revokedAt && (!candidate.onboarding || candidate.onboarding.stage === "active");
}
function withoutWorkflow(candidate) {
  if (!candidate) return null;
  const { onboarding, revokedAt, ...safe } = candidate;
  return safe;
}
async function readVersion(storage = options()) {
  const result = await get(BLOB_KEY, { ...storage, useCache: false });
  // Missing/corrupt data is NOT an empty database. Migration is explicit.
  if (!result || result.statusCode !== 200 || !result.stream) {
    throw new Error("Private candidate database is unavailable. Complete migration first.");
  }
  const data = await new Response(result.stream).json();
  if (!data || typeof data !== "object" || Array.isArray(data) ||
      Object.values(data).some(candidate => !candidate || typeof candidate !== "object" || Array.isArray(candidate))) {
    throw new Error("Invalid candidate database");
  }
  return { map: Object.assign(Object.create(null), data), readEtag: result.blob?.etag };
}

async function metadataEtag(storage) {
  // Use the Blob metadata API for the version identifier accepted by PUT,
  // not an HTTP representation tag that may come from a download response.
  const metadata = await head(BLOB_KEY, { token: storage.token });
  const etag = metadata?.etag;
  if (typeof etag !== "string" || !etag.trim() || /^W\//i.test(etag)) {
    throw new Error("Private candidate database metadata ETag is missing or weak.");
  }
  return etag;
}

function isPreconditionFailure(error) {
  return error instanceof BlobPreconditionFailedError ||
    error?.name === "BlobPreconditionFailedError";
}

function retryDelay(attempt) {
  return new Promise(resolve => setTimeout(resolve, 60 * (attempt + 1) + Math.random() * 80));
}

// The pure mutator must not send email or perform external effects.
// Pin the version BEFORE reading the JSON, verify the same version still
// exists AFTER reading it, then write only with that exact version.
// This prevents using an ETag for a newer record with stale JSON.
export async function mutateCandidatesMap(mutator) {
  const storage = options();
  let stableVersionRejected = false;

  for (let i = 0; i < 6; i++) {
    const before = await metadataEtag(storage);
    const { map, readEtag } = await readVersion(storage);
    const after = await metadataEtag(storage);

    if (before !== after) {
      stableVersionRejected = false;
      if (i < 5) await retryDelay(i);
      continue;
    }

    const outcome = mutator(map);
    if (outcome.changed === false) return outcome.result;

    try {
      // Vercel's metadata ETag is passed unchanged. Every write remains
      // conditional even if the download ETag has different formatting.
      await put(BLOB_KEY, JSON.stringify(map), {
        ...storage,
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "application/json",
        cacheControlMaxAge: 60,
        ifMatch: before,
      });
      return outcome.result;
    } catch (err) {
      if (!isPreconditionFailure(err)) throw err;
      const latest = await metadataEtag(storage);
      stableVersionRejected = latest === before;
      if (i === 5) {
        // Only log safe boolean diagnostics: never tags, tokens or records.
        console.error("[ICSI_CANDIDATE_CONDITIONAL_WRITE_FAILED]", {
          stableVersionRejected,
          metadataMatchesDownload: before === readEtag,
          downloadTagWeak: typeof readEtag === "string" && /^W\//i.test(readEtag),
        });
      }
      if (i < 5) await retryDelay(i);
    }
  }

  if (stableVersionRejected) {
    const error = new Error("Private storage rejected the stable metadata ETag.");
    error.name = "CandidateStoreETagError";
    throw error;
  }
  throw Object.assign(new Error("Concurrent update. Refresh and retry."), { status: 409 });
}
export async function getAllCandidates() { return (await readVersion()).map; }
export async function getRawCandidate(token) {
  const map = await getAllCandidates();
  return map[String(token || "").trim()] || null;
}
// Used by candidate login/session/module routes. Pending/revoked access fails closed.
// Public-facing candidate objects never contain NDA/e-mail jobs or signing metadata.
export async function getCandidateByToken(token) {
  const candidate = await getRawCandidate(token);
  return isActiveCandidate(candidate) ? withoutWorkflow(candidate) : null;
}
// Preserve familiar exports, but never return pending or private workflow data
// via the general candidate-facing read helper.
export async function readCandidatesMap() {
  const map = await getAllCandidates();
  return Object.fromEntries(Object.entries(map).filter(([, c]) => isActiveCandidate(c)).map(([t, c]) => [t, withoutWorkflow(c)]));
}
// Whole-map writes would discard audit data or overwrite concurrent updates.
// All writes in this upgrade use mutateCandidatesMap.
export async function writeCandidatesMap() {
  throw new Error("Direct candidate-map overwrites are disabled; use atomic candidate mutations.");
}
export async function upsertCandidate(token, cleaned, expectedRevision) {
  const t = String(token || "").trim();
  if (!t) throw new Error("Missing token");
  return mutateCandidatesMap((map) => {
    const old = map[t];
    if (!old) throw Object.assign(new Error("Candidate not found"), { status: 404 });
    if (old.revokedAt || (old.onboarding && old.onboarding.stage !== "active")) {
      throw Object.assign(new Error("Pending or revoked candidates cannot be edited through the course editor."), { status: 409 });
    }
    if ((old.revision || 0) !== expectedRevision) throw Object.assign(new Error("Candidate changed. Refresh and reopen the profile."), { status: 409 });
    if (old.onboarding && ["candidateId","name","email","course"].some(field=>String(old[field]||"")!==cleaned[field])) {
      throw Object.assign(new Error("Identity and course are fixed to the accepted NDA and payment. Register a separate enrolment for another candidate or course."),{status:409});
    }
    if (Object.entries(map).some(([k,c])=>k!==t && !c.revokedAt && String(c.candidateId||"").toLowerCase()===cleaned.candidateId.toLowerCase())) {
      throw Object.assign(new Error("Candidate ID already exists."),{status:409});
    }
    map[t] = { ...old, ...cleaned, revision: (old.revision || 0) + 1 };
    return { result: { token: t, candidate: map[t] } };
  });
}
export async function deleteCandidate(token) {
  const t = String(token || "").trim();
  return mutateCandidatesMap((map) => {
    const existing = map[t];
    if (!existing || existing.revokedAt) return { changed: false, result: { deleted: false } };
    // Keep onboarding audit records, even when access is revoked.
    map[t] = { ...existing, revokedAt: new Date().toISOString(), revision: (existing.revision || 0) + 1 };
    return { result: { deleted: true } };
  });
}
export async function listCandidates() {
  const map = await readCandidatesMap();
  return Object.entries(map).map(([token, candidate]) => ({ token, ...candidate, expired: isExpired(candidate.expiresAt) }));
}
