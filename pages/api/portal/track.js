// pages/api/portal/track.js
// Records a module-open event only for a current, authorised enrolment.
// An "opened" event is not proof of course completion or assessment success.
import { authorizePortalCandidate } from "../../../lib/portalCandidateAccess";
import { markOpened } from "../../../lib/portalStore";

function cleanSegment(value) {
  if (typeof value !== "string") return "";
  const segment = value.trim().toLowerCase();
  return /^[a-z0-9_-]{1,128}$/.test(segment) ? segment : "";
}

function moduleIsAssigned(candidate, slug) {
  return Array.isArray(candidate.modules) &&
    candidate.modules.some((item) => cleanSegment(item?.slug || item?.path || "") === slug);
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  try {
    let body = req.body;
    if (typeof body === "string") {
      try { body = JSON.parse(body); }
      catch { return res.status(400).json({ ok: false, error: "Invalid request" }); }
    }

    const course = cleanSegment(body?.course);
    const moduleSlug = cleanSegment(body?.module);
    if (!course || !moduleSlug) {
      return res.status(400).json({ ok: false, error: "Missing or invalid module parameters." });
    }

    // Checks the signed session AND the current private candidate record:
    // pending onboarding, revocation, expiry or identity/course changes.
    const access = await authorizePortalCandidate(req);
    if (!access.ok) {
      return res.status(access.status).json({ ok: false, error: access.error });
    }

    const { candidate } = access;
    const candidateCourse = cleanSegment(candidate.course);
    if (!candidateCourse || candidateCourse !== course) {
      return res.status(403).json({ ok: false, error: "Not authorized for this course." });
    }
    if (!moduleIsAssigned(candidate, moduleSlug)) {
      return res.status(404).json({ ok: false, error: "Module not found or not assigned." });
    }
    const language = String(candidate.language || "en").trim().toLowerCase();
    if (!["en", "fr"].includes(language)) {
      return res.status(403).json({ ok: false, error: "Unsupported course language." });
    }

    // Use the live, verified candidate identity, never an ID supplied by
    // the request body. Preserve the existing portalStore write contract.
    const candidateId = String(candidate.candidateId || "").trim();
    if (!candidateId) {
      return res.status(403).json({ ok: false, error: "Candidate identity is unavailable." });
    }
    await markOpened(candidateId, candidateCourse, moduleSlug);

    return res.status(200).json({ ok: true });
  } catch {
    // Do not leak internal storage errors or credentials to the browser.
    return res.status(500).json({ ok: false, error: "Unable to record module progress. Please retry." });
  }
}
