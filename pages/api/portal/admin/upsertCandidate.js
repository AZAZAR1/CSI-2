import { adminGuard, upsertCandidate } from "../../../../lib/portalCandidatesBlob";
import { cleanCandidate, registerCandidate, adminCandidate } from "../../../../lib/portalOnboarding";

export default async function handler(req,res) {
  res.setHeader("Cache-Control","private, no-store, max-age=0");
  const g=adminGuard(req);
  if(!g.ok)return res.status(g.status).json({ok:false,error:g.error});
  if(req.method!=="POST")return res.status(405).json({ok:false,error:"Method not allowed"});
  try {
    const body=typeof req.body==="string"?JSON.parse(req.body):req.body||{};
    const cleaned=cleanCandidate(body.candidate);
    const token=String(body.token||"").trim();
    if(!token) {
      const candidate=await registerCandidate(cleaned,body.onboarding);
      return res.status(200).json({ok:true,token:candidate.token,candidate});
    }
    if(!Number.isInteger(body.revision)||body.revision<0)return res.status(409).json({ok:false,error:"Refresh the upgraded admin portal and reopen the candidate."});
    const saved=await upsertCandidate(token,cleaned,body.revision);
    return res.status(200).json({ok:true,token:saved.token,candidate:adminCandidate(saved.token,saved.candidate)});
  }catch(err){
    const status=err.status||500;
    return res.status(status).json({ok:false,error:status<500?err.message:"Unable to save candidate. Refresh the directory before retrying."});
  }
}
