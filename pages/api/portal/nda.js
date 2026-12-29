import { viewNda,acceptNda } from "../../../lib/portalOnboarding";
export default async function handler(req,res) {
  res.setHeader("Cache-Control","private, no-store, max-age=0");
  res.setHeader("Referrer-Policy","no-referrer");
  res.setHeader("X-Robots-Tag","noindex, nofollow");
  if(req.method!=="POST")return res.status(405).json({ok:false,error:"Method not allowed"});
  try {
    const body=typeof req.body==="string"?JSON.parse(req.body):req.body||{};
    if(body.action==="view")return res.status(200).json({ok:true,...await viewNda(body.code)});
    if(body.action==="accept")return res.status(200).json({ok:true,...await acceptNda(body.code,body.agreed,body.digest)});
    return res.status(400).json({ok:false,error:"Invalid request"});
  }catch(err) {
    const status=err.status||500;
    return res.status(status).json({ok:false,error:status<500?err.message:"Unable to complete this request. Please try again or contact ICSI."});
  }
}
export const config={api:{bodyParser:{sizeLimit:"8kb"}}};
