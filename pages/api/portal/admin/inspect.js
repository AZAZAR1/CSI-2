import { adminGuard,getAllCandidates } from "../../../../lib/portalCandidatesBlob";
import { adminCandidate } from "../../../../lib/portalOnboarding";
export default async function handler(req,res) {
  res.setHeader("Cache-Control","private, no-store, max-age=0");
  const g=adminGuard(req);
  if(!g.ok)return res.status(g.status).json({ok:false,error:g.error});
  if(req.method!=="GET")return res.status(405).json({ok:false,error:"Method not allowed"});
  try{
    const map=await getAllCandidates();
    const tokens=Object.keys(map).sort();
    return res.status(200).json({ok:true,tokens,candidates:tokens.map(t=>adminCandidate(t,map[t]))});
  }catch{
    return res.status(500).json({ok:false,error:"Private candidate database unavailable. Verify the migration and environment configuration."});
  }
}
