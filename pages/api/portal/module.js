// Protected PDF endpoint. Authorization is re-checked against the current
// private candidate record before any filesystem read.
// PDF structure: content/<course>/<language>/<module-slug>.pdf
import fs from "fs/promises";
import path from "path";
import { authorizePortalCandidate } from "../../../lib/portalCandidateAccess";

function cleanSegment(value) {
  if(typeof value!=="string")return "";
  const segment=value.trim().toLowerCase();
  return /^[a-z0-9_-]+$/.test(segment)?segment:"";
}
function moduleIsAssigned(candidate,slug) {
  return Array.isArray(candidate.modules) && candidate.modules.some(item=>cleanSegment(item?.slug||item?.path||"")===slug);
}

export default async function handler(req,res) {
  res.setHeader("Cache-Control","private, no-store, max-age=0");
  res.setHeader("Pragma","no-cache");
  res.setHeader("X-Content-Type-Options","nosniff");
  if(req.method!=="GET") {
    res.setHeader("Allow","GET");
    return res.status(405).json({ok:false,error:"Method not allowed"});
  }
  try {
    const course=cleanSegment(req.query?.course);
    const moduleSlug=cleanSegment(req.query?.module);
    if(!course||!moduleSlug)return res.status(400).json({ok:false,error:"Missing or invalid module parameters."});

    const access=await authorizePortalCandidate(req);
    if(!access.ok)return res.status(access.status).json({ok:false,error:access.error});
    const {candidate}=access;
    if(cleanSegment(candidate.course)!==course)return res.status(403).json({ok:false,error:"Not authorized for this course."});
    if(!moduleIsAssigned(candidate,moduleSlug))return res.status(404).json({ok:false,error:"Module not found or not assigned."});

    // The candidate's current language, not a query parameter or cookie,
    // selects the PDF. A change in EN/FR takes effect on the next request.
    const language=String(candidate.language||"en").trim().toLowerCase();
    if(!["en","fr"].includes(language))return res.status(400).json({ok:false,error:"Unsupported course language."});
    const pdfPath=path.join(process.cwd(),"content",course,language,moduleSlug+".pdf");
    let pdfBuffer;
    try { pdfBuffer=await fs.readFile(pdfPath); }
    catch(err){
      if(err?.code==="ENOENT")return res.status(404).json({ok:false,error:"The assigned module file is not available."});
      throw err;
    }
    res.setHeader("Content-Type","application/pdf");
    res.setHeader("Content-Disposition",'inline; filename="'+course+"-"+moduleSlug+'.pdf"');
    res.setHeader("Content-Length",String(pdfBuffer.length));
    return res.status(200).send(pdfBuffer);
  }catch{
    return res.status(500).json({ok:false,error:"Unable to load this module. Please retry."});
  }
}

