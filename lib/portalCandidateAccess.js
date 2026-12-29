// Server-only candidate-facing authorization shared by session and PDF routes.
import { verifySession, getSessionCookieName } from "./portalSession";
import { getCandidateByToken, isExpired } from "./portalCandidatesBlob";

function cookieValue(req, name) {
  const raw = String(req.headers?.cookie || "");
  const match = raw.split(";").map(part=>part.trim()).find(part=>part.startsWith(name+"="));
  if (!match) return "";
  try { return decodeURIComponent(match.slice(name.length+1)); }
  catch { return ""; }
}
function denied(status,error) { return {ok:false,status,error}; }

export async function authorizePortalCandidate(req) {
  const value=cookieValue(req,getSessionCookieName());
  if(!value)return denied(401,"Not signed in.");
  let session;
  try { session=verifySession(value); } catch { return denied(401,"Not signed in."); }
  if(!session || typeof session.token!=="string" || !session.token.trim())return denied(401,"Not signed in.");
  if(isExpired(session.expiresAt))return denied(403,"Access expired.");

  // The private candidate store is consulted on every protected request.
  // getCandidateByToken returns null for pending or revoked enrolments.
  const candidate=await getCandidateByToken(session.token);
  if(!candidate)return denied(401,"Candidate access is unavailable.");
  if(isExpired(candidate.expiresAt))return denied(403,"Candidate access expired.");

  // Existing signSession inputs carry candidate ID and course. If those
  // claims are present, a changed identity/course requires a fresh login.
  if(session.candidateId!=null && String(session.candidateId)!==String(candidate.candidateId||""))return denied(401,"Candidate details changed. Please sign in again.");
  if(session.course!=null && String(session.course).trim().toLowerCase()!==String(candidate.course||"").trim().toLowerCase())return denied(401,"Course changed. Please sign in again.");
  return {ok:true,candidate,session};
}
