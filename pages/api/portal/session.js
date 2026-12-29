import { authorizePortalCandidate } from "../../../lib/portalCandidateAccess";
import { getProgress } from "../../../lib/portalStore";

export default async function handler(req,res) {
  res.setHeader("Cache-Control","private, no-store, max-age=0");
  res.setHeader("X-Content-Type-Options","nosniff");
  if(req.method!=="GET") {
    res.setHeader("Allow","GET");
    return res.status(405).json({ok:false,error:"Method not allowed"});
  }
  try {
    const access=await authorizePortalCandidate(req);
    if(!access.ok)return res.status(access.status).json({ok:false,error:access.error});
    const {candidate}=access;
    const progress=await getProgress(candidate.candidateId);
    return res.status(200).json({
      ok:true,candidate:{
        candidateId:candidate.candidateId,
        name:candidate.name,
        course:candidate.course,
        language:candidate.language||"en",
        expiresAt:candidate.expiresAt,
        modules:Array.isArray(candidate.modules)?candidate.modules:[],
        progress,
      },
    });
  } catch {
    return res.status(500).json({ok:false,error:"Candidate session unavailable. Please retry."});
  }
}
