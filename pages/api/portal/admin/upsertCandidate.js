// pages/api/portal/admin/upsertCandidate.js
import { adminGuard, upsertCandidate } from "../../../../lib/portalCandidatesBlob";
import { cleanCandidate, registerCandidate, adminCandidate } from "../../../../lib/portalOnboarding";

// These codes are safe for an authenticated administrator. Never log the
// submitted profile, database contents, cookie, admin key or raw Blob token.
function classifyError(err) {
  const type = typeof err?.name === "string" &&
    /^[A-Za-z][A-Za-z0-9_]{0,79}$/.test(err.name) ? err.name : "UnknownError";
  const msg = String(err?.message || "").toLowerCase();
  if (!process.env.PORTAL_PRIVATE_BLOB_TOKEN?.trim()) {
    return { code: "CANDIDATE_STORE_TOKEN_MISSING", type, status: 503 };
  }
  if (type === "BlobPreconditionFailedError" || msg.includes("concurrent update") || msg.includes("precondition failed")) {
    return { code: "CANDIDATE_WRITE_CONFLICT", type, status: 409 };
  }
  if (type === "BlobAccessError" || /access denied|permission denied|unauthori[sz]ed|forbidden|invalid token|token is invalid/.test(msg)) {
    return { code: "CANDIDATE_STORE_WRITE_DENIED", type, status: 503 };
  }
  if (/already exists|overwrite/.test(msg)) {
    return { code: "CANDIDATE_STORE_OVERWRITE_REJECTED", type, status: 503 };
  }
  if (/private candidate database is unavailable|invalid candidate database/.test(msg)) {
    return { code: "CANDIDATE_STORE_READ_FAILED", type, status: 503 };
  }
  if (/etag|if.match/.test(msg)) {
    return { code: "CANDIDATE_STORE_ETAG_FAILED", type, status: 503 };
  }
  if (/rate limit|too many requests|throttl/.test(msg) || type === "BlobRateLimitedError") {
    return { code: "CANDIDATE_STORE_RATE_LIMIT", type, status: 503 };
  }
  return { code: "CANDIDATE_SAVE_FAILED", type, status: 500 };
}

const messages = {
  CANDIDATE_STORE_TOKEN_MISSING: "The private candidate store credential is missing.",
  CANDIDATE_WRITE_CONFLICT: "Another update changed the database. Refresh the directory and reopen the profile.",
  CANDIDATE_STORE_WRITE_DENIED: "Private storage rejected the write. Check the private read-write token.",
  CANDIDATE_STORE_OVERWRITE_REJECTED: "Private storage rejected the conditional overwrite.",
  CANDIDATE_STORE_READ_FAILED: "The private candidate database could not be read.",
  CANDIDATE_STORE_ETAG_FAILED: "Private storage rejected the record version check.",
  CANDIDATE_STORE_RATE_LIMIT: "Private storage is temporarily rate limited. Please retry.",
  CANDIDATE_SAVE_FAILED: "Unable to save candidate. Refresh the directory before retrying.",
};

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const g = adminGuard(req);
  if (!g.ok) return res.status(g.status).json({ ok: false, error: g.error });
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  let action = "unknown";
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const cleaned = cleanCandidate(body.candidate);
    const token = String(body.token || "").trim();
    if (!token) {
      action = "register";
      const candidate = await registerCandidate(cleaned, body.onboarding);
      return res.status(200).json({ ok: true, token: candidate.token, candidate });
    }
    action = "edit";
    if (!Number.isInteger(body.revision) || body.revision < 0) {
      return res.status(409).json({
        ok: false,
        error: "Refresh the upgraded admin portal and reopen the candidate.",
      });
    }
    const saved = await upsertCandidate(token, cleaned, body.revision);
    return res.status(200).json({
      ok: true,
      token: saved.token,
      candidate: adminCandidate(saved.token, saved.candidate),
    });
  } catch (err) {
    const status = Number(err?.status) || 500;
    const info = classifyError(err);
    if (info.code === "CANDIDATE_SAVE_FAILED" &&
        info.type === "Error" && [400, 404, 409, 410, 422].includes(status)) {
      // Expected application-level validation and revision rules.
      return res.status(status).json({ ok: false, error: err.message });
    }
    // Log the SDK class and safe error classification only. Raw error
    // details can contain URLs or credentials and must not be emitted.
    console.error("[ICSI_ADMIN_SAVE_FAILED]", {
      action, code: info.code, type: info.type,
    });
    return res.status(info.status).json({
      ok: false,
      code: info.code,
      error: messages[info.code] + " [" + info.code + " / " + info.type + "]",
    });
  }
}
