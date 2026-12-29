import { adminGuard } from "../../../../lib/portalCandidatesBlob";
import { adminWorkflowAction } from "../../../../lib/portalOnboarding";
export default async function handler(req,res) {
  res.setHeader("Cache-Control","private, no-store, max-age=0");
  const g=adminGuard(req);
  if(!g.ok)return res.status(g.status).json({ok:false,error:g.error});
  if(req.method!=="POST")return res.status(405).json({ok:false,error:"Method not allowed"});
  try {
    const body=typeof req.body==="string"?JSON.parse(req.body):req.body||{};
    const token=String(body.token||"").trim();
    if(!token)return res.status(400).json({ok:false,error:"Missing candidate"});
    const result=await adminWorkflowAction(token,body.action,body);
    return res.status(200).json(body.action==="archive"?{ok:true,archive:result}:{ok:true,candidate:result});
  } catch(err) {
    const status=err.status||500;
    return res.status(status).json({ok:false,error:status<500?err.message:"Onboarding request failed. Refresh the record and retry if needed."});
  }
}
