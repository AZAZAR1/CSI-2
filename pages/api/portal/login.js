// Candidate login — only active, unexpired enrolments can receive a session.
import { getCandidateByToken, isExpired } from "../../../lib/portalCandidatesBlob";
import { signSession, getSessionCookieName } from "../../../lib/portalSession";

const WEEK=7*24*60*60*1000;

function cookie(name,value,opts={}) {
  const parts=[name+"="+encodeURIComponent(value)];
  if(opts.httpOnly)parts.push("HttpOnly");
  if(opts.secure)parts.push("Secure");
  if(opts.sameSite)parts.push("SameSite="+opts.sameSite);
  if(opts.path)parts.push("Path="+opts.path);
  if(opts.maxAge!=null)parts.push("Max-Age="+opts.maxAge);
  return parts.join("; ");
}

export default async function handler(req,res) {
  res.setHeader("Cache-Control","private, no-store, max-age=0");
  res.setHeader("X-Content-Type-Options","nosniff");
  if(req.method!=="POST") {
    res.setHeader("Allow","POST");
    return res.status(405).json({ok:false,error:"Method not allowed"});
  }
  try {
    let body=req.body;
    if(typeof body==="string"){
      try{body=JSON.parse(body);}catch{return res.status(400).json({ok:false,error:"Invalid request"});}
    }
    const token=typeof body?.token==="string"?body.token.trim():"";
    if(!token || token.length>1024)return res.status(400).json({ok:false,error:"Missing or invalid token"});
    const candidate=await getCandidateByToken(token);
    if(!candidate)return res.status(401).json({ok:false,error:"Invalid or inactive token"});
    if(isExpired(candidate.expiresAt))return res.status(403).json({ok:false,error:"Token expired"});

    // The signed expiry must also have a 7-day ceiling, not just the
    // browser cookie. Never issue a session beyond the course expiry.
    const now=Date.now();
    const end=Math.min(Date.parse(candidate.expiresAt),now+WEEK);
    const maxAge=Math.floor((end-now)/1000);
    if(!Number.isFinite(end)||maxAge<1)return res.status(403).json({ok:false,error:"Token expired"});
    const signed=signSession({
      token,
      candidateId:candidate.candidateId,
      course:candidate.course,
      expiresAt:new Date(end).toISOString(),
    });
    res.setHeader("Set-Cookie",cookie(getSessionCookieName(),signed,{
      httpOnly:true,secure:true,sameSite:"Lax",path:"/",maxAge,
    }));
    return res.status(200).json({
      ok:true,candidate:{
        candidateId:candidate.candidateId,name:candidate.name,course:candidate.course,
        expiresAt:candidate.expiresAt,language:candidate.language||"en",
      },
    });
  }catch{
    return res.status(500).json({ok:false,error:"Login unavailable. Please retry or contact ICSI."});
  }
}
