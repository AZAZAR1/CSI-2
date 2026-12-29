// pages/api/portal/session.js
import { authorizePortalCandidate } from "../../../lib/portalCandidateAccess";
import { getProgress } from "../../../lib/portalStore";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  try {
    // Always enforce the live candidate and session checks, before any
    // optional activity tracking. Failure here never grants access.
    const access = await authorizePortalCandidate(req);
    if (!access.ok) {
      return res.status(access.status).json({ ok: false, error: access.error });
    }

    const { candidate } = access;
    let progress = {};
    let progressAvailable = true;

    try {
      progress = await getProgress(candidate.candidateId);
    } catch (err) {
      // Module-open tracking is ancillary to an already authorised
      // candidate session. Do not cause a login loop during a storage
      // outage, and do not write an empty record or imply any module passed.
      progressAvailable = false;
      console.warn("[ICSI_SESSION_PROGRESS_UNAVAILABLE]", {
        reason: !process.env.PORTAL_PROGRESS_BLOB_TOKEN?.trim()
          ? "PROGRESS_TOKEN_MISSING"
          : "PROGRESS_READ_FAILED",
        type: /^[A-Za-z][A-Za-z0-9_]{0,79}$/.test(String(err?.name || ""))
          ? err.name
          : "UnknownError",
      });
    }

    return res.status(200).json({
      ok: true,
      candidate: {
        candidateId: candidate.candidateId,
        name: candidate.name,
        course: candidate.course,
        language: candidate.language || "en",
        expiresAt: candidate.expiresAt,
        modules: Array.isArray(candidate.modules) ? candidate.modules : [],
        progress,
        progressAvailable,
      },
    });
  } catch (err) {
    console.error("[ICSI_SESSION_AUTHORIZATION_FAILED]", {
      reason: !process.env.PORTAL_PRIVATE_BLOB_TOKEN?.trim()
        ? "CANDIDATE_STORE_TOKEN_MISSING"
        : "CANDIDATE_AUTHORIZATION_FAILED",
      type: /^[A-Za-z][A-Za-z0-9_]{0,79}$/.test(String(err?.name || ""))
        ? err.name
        : "UnknownError",
    });
    return res.status(500).json({ ok: false, error: "Candidate session unavailable. Please retry." });
  }
}
