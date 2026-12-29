// Server-only workflow engine. All state transitions use a conditional private-store write.
import crypto from "crypto";
import { mutateCandidatesMap, getAllCandidates, getRawCandidate, generateTokenHex, isExpired } from "./portalCandidatesBlob";
import { buildNda, ndaText } from "./portalNdaTemplates";

const DAY = 86400000;
const DEFAULT_COURSES = {
  ccs: {
    standard: "https://buy.stripe.com/5kQfZafoB3QN7tJ328ak002",
    discounted: "https://buy.stripe.com/28E00cfoB873cO3dGMak003",
    module0: { en: "Module 0 - Scientific Foundations", fr: "Module 0 - Fondements scientifiques" },
  },
};
const fail = (message, status = 400) => { throw Object.assign(new Error(message), { status }); };
const timestamp = () => new Date().toISOString();
const hash = (value) => crypto.createHash("sha256").update(value).digest("hex");
function equal(a,b) {
  const x = Buffer.from(String(a || "")), y = Buffer.from(String(b || ""));
  return x.length === y.length && crypto.timingSafeEqual(x,y);
}
const languageCode = (value) => String(value || "").trim().toLowerCase();
function configuredCourse(course, rate, language) {
  let map = DEFAULT_COURSES;
  if (process.env.PORTAL_COURSES_JSON) {
    try { map = JSON.parse(process.env.PORTAL_COURSES_JSON); }
    catch { fail("PORTAL_COURSES_JSON is invalid", 500); }
  }
  if (!map || typeof map !== "object" || Array.isArray(map)) fail("Invalid course configuration.",500);
  const config = Object.hasOwn(map, course) && map[course];
  if (!["standard","discounted"].includes(rate)) fail("Select a standard or discounted rate.");
  if (!config) fail("Payment links and Module 0 are not configured for this course. Contact the portal administrator.");
  let link;
  try { link = new URL(config[rate]); } catch { fail("Payment link not configured for this course and rate.", 500); }
  if (link.protocol !== "https:" || link.hostname !== "buy.stripe.com" || link.username || link.password) fail("Invalid Stripe checkout configuration.",500);
  if (typeof config.module0?.[language] !== "string" || !config.module0[language].trim()) fail("Initial module is not configured for this course language.",500);
  return { link: link.toString(), firstModule: { slug: "module-0", title: config.module0[language].trim() } };
}
function signingSecret() {
  const secret = String(process.env.PORTAL_NDA_SIGNING_SECRET || "");
  if (secret.length < 32) fail("NDA signing secret is not configured.",500);
  return secret;
}
function deliveryConfig() {
  const from = String(process.env.PORTAL_MAIL_FROM || "").trim();
  if (!from || !process.env.RESEND_API_KEY) fail("Resend email configuration is incomplete.",500);
  let base;
  try { base = new URL(process.env.PORTAL_BASE_URL); } catch { fail("PORTAL_BASE_URL is not configured.",500); }
  if (base.protocol !== "https:" || base.pathname !== "/" || base.search || base.hash || base.username || base.password) fail("PORTAL_BASE_URL must be an HTTPS origin.",500);
  signingSecret();
  return { from, base: base.origin };
}
function signatureFor(id) {
  return crypto.createHmac("sha256", signingSecret()).update("icsi-nda-v1:" + id).digest("base64url");
}
function signingCode(id) { return id + "." + signatureFor(id); }
function parseCode(code) {
  const input = String(code || "");
  const m = input.match(/^([a-f0-9]{48})\.([A-Za-z0-9_-]{43})$/);
  if (!m || !equal(m[2],signatureFor(m[1]))) fail("Invalid or expired NDA link.",404);
  return m[1];
}
function job(from, recipient, subject, text) {
  // Plain-text email includes the entire personalised undertaking and link.
  // Provider payload remains byte-stable for idempotent retry.
  return { id: crypto.randomUUID(), createdAt: timestamp(), state: "queued",
    payload: { from, to: [recipient], subject, text }, sentAt: null, providerId: null, lastError: null, attempts: 0 };
}
function event(candidate, type, extra={}) {
  candidate.onboarding.events.push({ type, at: timestamp(), ...extra });
}
function bump(candidate) { candidate.revision = (candidate.revision || 0) + 1; }
function paymentJob(c) {
  const o = c.onboarding, fr = c.language === "fr";
  const rateLabel = fr ? (o.payment.rate === "standard" ? "tarif standard" : "tarif préférentiel") : (o.payment.rate === "standard" ? "standard rate" : "discounted rate");
  const text = fr ?
    ["Bonjour " + c.name + ",","Merci pour votre inscription à l’International Cigar Sommelier Institute (ICSI®).","Formation : " + c.course.toUpperCase(),"Tarif : " + rateLabel,"Veuillez régler vos frais de formation via le lien Stripe sécurisé suivant :\n"+o.payment.link,"Dès confirmation du paiement par notre équipe, vous recevrez votre engagement de confidentialité.","Cordialement,\nL’équipe ICSI"].join("\n\n") :
    ["Dear " + c.name + ",","Thank you for registering with the International Cigar Sommelier Institute (ICSI®).","Course: "+c.course.toUpperCase(),"Rate: "+rateLabel,"Please complete your payment via the following Stripe checkout link:\n"+o.payment.link,"Once our team confirms payment, you will receive your confidentiality undertaking.","Kind regards,\nThe ICSI Team"].join("\n\n");
  return job(o.from,c.email,fr?"ICSI – Règlement de votre formation":"ICSI – Course payment",text);
}
function newNda(c) {
  const o = c.onboarding;
  const id = generateTokenHex(24), document = buildNda(c, o.ndaLanguage);
  const issuedAt = timestamp(), expiresAt = new Date(Date.now()+14*DAY).toISOString();
  const digest = hash(ndaText(document));
  const url = o.base + "/portal/nda#" + signingCode(id);
  const fr = document.language === "fr";
  const text = [
    fr ? "Bonjour " + c.name + "," : "Dear " + c.name + ",",
    fr ? "Votre paiement a été confirmé. Veuillez lire votre engagement personnalisé ci-dessous, puis confirmer votre acceptation via ce lien :" : "Your payment has been confirmed. Please read your personalised undertaking below, then confirm acceptance using this link:",
    url, fr ? "Ce lien est valable 14 jours." : "This link is valid for 14 days.",
    ndaText(document),
    fr ? "Cordialement,\nL’équipe ICSI" : "Kind regards,\nThe ICSI Team",
  ].join("\n\n");
  return {
    id, document, digest, issuedAt, expiresAt, acceptedAt: null,
    acceptance: null, email: job(o.from,c.email,fr?"ICSI – Engagement de confidentialité":"ICSI – Confidentiality & Intellectual Property Undertaking",text),
  };
}
function accessJob(c, token) {
  const o = c.onboarding, fr = c.language === "fr";
  const text = fr ?
    ["Bonjour "+c.name+",","Merci d’avoir accepté votre engagement de confidentialité. Votre inscription ICSI est maintenant finalisée. Le Module 0 vous a été attribué.","Portail candidat : "+o.base+"/portal/login","Jeton d’accès : "+token,"Conservez ce jeton confidentiel. Si votre date de validité est dépassée, contactez l’équipe ICSI.","Cordialement,\nL’équipe ICSI"].join("\n\n") :
    ["Dear "+c.name+",","Thank you for accepting your confidentiality undertaking. Your ICSI enrolment is now complete and Module 0 has been assigned to you.","Candidate portal: "+o.base+"/portal/login","Access token: "+token,"Keep this token confidential. If your access validity date has passed, please contact ICSI.","Kind regards,\nThe ICSI Team"].join("\n\n");
  return job(o.from,c.email,fr?"ICSI – Accès à votre formation":"ICSI – Candidate portal access",text);
}
function getJob(candidate, kind) {
  const o = candidate?.onboarding;
  if (!o || candidate.revokedAt) return null;
  if (kind === "payment" && o.stage === "awaiting_payment") return o.payment.email;
  if (kind === "nda" && o.stage === "awaiting_nda" && Date.parse(o.nda.expiresAt)>Date.now()) return o.nda.email;
  if (kind === "access" && o.stage === "active") return o.accessEmail;
  return null;
}
function publicJob(j) {
  return j ? { state: j.state, sentAt: j.sentAt, lastError: j.lastError, attempts: j.attempts } : null;
}
export function adminCandidate(token, c) {
  const o = c.onboarding;
  return { token, candidateId: c.candidateId || "", name:c.name||"",email:c.email||"",course:c.course||"",
    language:c.language||"en",expiresAt:c.expiresAt||"",modules:Array.isArray(c.modules)?c.modules:[],
    revision:c.revision||0,expired:isExpired(c.expiresAt),revokedAt:c.revokedAt||null,
    onboarding:o ? {
      stage: c.revokedAt?"revoked":o.stage,registeredAt:o.registeredAt,ndaLanguage:o.ndaLanguage,
      payment:{rate:o.payment.rate,confirmedAt:o.payment.confirmedAt||null,reference:o.payment.reference||"",email:publicJob(o.payment.email)},
      nda:o.nda?{issuedAt:o.nda.issuedAt,expiresAt:o.nda.expiresAt,acceptedAt:o.nda.acceptedAt,version:o.nda.document.version,email:publicJob(o.nda.email)}:null,
      accessEmail:publicJob(o.accessEmail),activatedAt:o.activatedAt||null,
    }:null,
  };
}
export async function getAdminCandidate(token) {
  const c=await getRawCandidate(token);
  if (!c) fail("Candidate not found",404);
  return adminCandidate(token,c);
}

// Queue state is persisted before Resend is called. Each job has a stable
// idempotency key and immutable payload. Retries after the 24h window require
// an explicit admin action to create a new job ID.
export async function sendWorkflowEmail(token, kind) {
  const c=await getRawCandidate(token);
  const j=getJob(c,kind);
  if (!j || j.state==="sent") return;
  if (Date.parse(j.createdAt)+DAY <= Date.now()) return;
  let sent=false, providerId=null;
  try {
    if (!process.env.RESEND_API_KEY) throw new Error("missing email service key");
    const response=await fetch("https://api.resend.com/emails",{
      method:"POST",headers:{"Authorization":"Bearer "+process.env.RESEND_API_KEY,"Content-Type":"application/json","Idempotency-Key":"icsi-onboarding/"+j.id},
      body:JSON.stringify(j.payload),signal:AbortSignal.timeout(12000),
    });
    const data=await response.json().catch(()=>({}));
    sent=response.ok&&typeof data.id==="string"; providerId=sent?data.id:null;
  } catch { /* remain retryable; never echo provider response or credentials */ }
  await mutateCandidatesMap((map)=>{
    const live=map[token], current=getJob(live,kind);
    if (!current || current.id!==j.id || current.state==="sent") return {changed:false,result:null};
    current.attempts=(current.attempts||0)+1;
    current.state=sent?"sent":"failed";current.lastError=sent?null:"Email provider did not confirm submission. Retry from onboarding.";
    if (sent) { current.sentAt=timestamp();current.providerId=providerId; }
    event(live,kind+(sent?"_email_sent":"_email_failed"),{jobId:j.id});
    bump(live);
    return {result:null};
  });
}

export async function registerCandidate(cleaned, input) {
  const registrationId=String(input?.registrationId||"");
  if (!/^[0-9a-f-]{36}$/i.test(registrationId)) fail("Invalid registration request ID.");
  const rate=String(input?.rate||"");
  const ndaLanguage=languageCode(input?.ndaLanguage||cleaned.language);
  if (!["en","fr"].includes(ndaLanguage)) fail("Select English or French NDA.");
  const config=configuredCourse(cleaned.course,rate,cleaned.language);
  const delivery=deliveryConfig();
  if (!cleaned.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned.email)) fail("A valid candidate email is required.");
  if (isExpired(cleaned.expiresAt)) fail("Access expiry must be in the future.");
  const token=await mutateCandidatesMap((map)=>{
    const old=Object.entries(map).find(([,x])=>x.onboarding?.registrationId===registrationId);
    if (old) {
      const [existingToken,x]=old;
      if (x.revokedAt || x.candidateId!==cleaned.candidateId || x.name!==cleaned.name || x.email!==cleaned.email || x.course!==cleaned.course || x.language!==cleaned.language || x.expiresAt!==cleaned.expiresAt || x.onboarding.payment.rate!==rate || x.onboarding.ndaLanguage!==ndaLanguage) fail("Registration changed. Refresh the directory before retrying.",409);
      return {changed:false,result:existingToken};
    }
    if (Object.values(map).some(x=>!x.revokedAt && String(x.candidateId||"").toLowerCase()===cleaned.candidateId.toLowerCase())) fail("Candidate ID already exists.",409);
    const t=generateTokenHex();
    const c={...cleaned,modules:[],revision:1,onboarding:{registrationId,stage:"awaiting_payment",registeredAt:timestamp(),
      ndaLanguage,base:delivery.base,from:delivery.from,firstModule:config.firstModule,
      payment:{rate,link:config.link,confirmedAt:null,reference:"",email:null},nda:null,priorNdas:[],accessEmail:null,events:[]}};
    c.onboarding.payment.email=paymentJob(c);
    event(c,"registered",{rate});
    map[t]=c;
    return {result:t};
  });
  await sendWorkflowEmail(token,"payment");
  return getAdminCandidate(token);
}

export async function adminWorkflowAction(token, action, input={}) {
  let kind=null;
  const outcome=await mutateCandidatesMap((map)=>{
    const c=map[token], o=c?.onboarding;
    if (!c || !o) fail("Managed onboarding record not found.",404);
    if (action==="archive") {
      if (!o.nda) fail("NDA has not been issued.",404);
      const d=o.nda;
      return {changed:false,result:{document:d.document,text:ndaText(d.document),digest:d.digest,issuedAt:d.issuedAt,acceptedAt:d.acceptedAt,acceptance:d.acceptance}};
    }
    if (c.revokedAt) fail("This registration has been revoked.",409);
    if (action==="confirm_payment") {
      if (o.stage!=="awaiting_payment") return {changed:false,result:{kind:o.stage==="awaiting_nda"?"nda":null}};
      o.payment.confirmedAt=timestamp();o.payment.reference=String(input.reference||"").trim().slice(0,240);
      o.nda=newNda(c);o.stage="awaiting_nda";event(c,"payment_confirmed");event(c,"nda_issued",{version:o.nda.document.version,digest:o.nda.digest});
      kind="nda";
    } else if (action==="reissue_nda") {
      if (o.stage!=="awaiting_nda") fail("NDA can only be reissued while awaiting acceptance.",409);
      o.priorNdas.push(o.nda);o.nda=newNda(c);event(c,"nda_reissued",{version:o.nda.document.version,digest:o.nda.digest});kind="nda";
    } else if (["retry_payment","retry_nda","retry_access"].includes(action)) {
      kind=action.slice(6);
      const current=getJob(c,kind);
      if (!current) fail("This email cannot be sent at the current stage.",409);
      // Explicit admin resend: rotate key only for an already-submitted message
      // or a job outside the provider's documented idempotency window.
      if (current.state==="sent" || Date.parse(current.createdAt)+DAY<=Date.now()) {
        const replacement={...current,id:crypto.randomUUID(),createdAt:timestamp(),state:"queued",sentAt:null,providerId:null,lastError:null,attempts:0};
        if(kind==="payment")o.payment.email=replacement;
        if(kind==="nda")o.nda.email=replacement;
        if(kind==="access")o.accessEmail=replacement;
        event(c,kind+"_email_requeued",{previousJobId:current.id});
      }
    } else fail("Unsupported onboarding action.");
    bump(c);
    return {result:{kind}};
  });
  if(action==="archive") return outcome;
  if(outcome.kind) await sendWorkflowEmail(token,outcome.kind);
  return getAdminCandidate(token);
}

function findNda(map,id) {
  return Object.entries(map).find(([,c])=>c.onboarding?.nda?.id===id && !c.revokedAt);
}
function validateNda(c,id) {
  const o=c?.onboarding, d=o?.nda;
  if(!d||d.id!==id||!o.payment.confirmedAt||c.revokedAt) fail("Invalid or expired NDA link.",404);
  if(!Number.isFinite(Date.parse(d.expiresAt))||Date.parse(d.expiresAt)<=Date.now()) fail("Invalid or expired NDA link.",404);
  if(!d.acceptedAt && o.stage!=="awaiting_nda") fail("Invalid or expired NDA link.",404);
  if(!equal(hash(ndaText(d.document)),d.digest)) fail("NDA verification failed.",409);
  if(!d.acceptedAt && (d.document.candidateName!==c.name||d.document.candidateEmail!==c.email||d.document.candidateId!==c.candidateId)) fail("Candidate details changed. Contact ICSI.",409);
  return d;
}
export async function viewNda(code) {
  const id=parseCode(code), match=findNda(await getAllCandidates(),id);
  if(!match)fail("Invalid or expired NDA link.",404);
  const d=validateNda(match[1],id);
  return {document:d.document,digest:d.digest,acceptedAt:d.acceptedAt};
}
export async function acceptNda(code, agreed, presentedDigest) {
  if(agreed!==true)fail("Explicit acceptance is required.");
  const id=parseCode(code);
  const result=await mutateCandidatesMap((map)=>{
    const match=findNda(map,id);
    if(!match)fail("Invalid or expired NDA link.",404);
    const [token,c]=match,o=c.onboarding,d=validateNda(c,id);
    if(!equal(presentedDigest,d.digest))fail("Document changed. Reopen the link and review the NDA.",409);
    if(d.acceptedAt) return {changed:false,result:{token,acceptedAt:d.acceptedAt,first:false,language:d.document.language}};
    d.acceptedAt=timestamp();d.acceptance={acceptedAt:d.acceptedAt,candidateName:d.document.candidateName,
      candidateEmail:d.document.candidateEmail,candidateId:d.document.candidateId,version:d.document.version,
      digest:d.digest,method:"explicit_confirmation_via_email_link"};
    o.stage="active";o.activatedAt=d.acceptedAt;
    c.modules=[{...o.firstModule}];o.accessEmail=accessJob(c,token);
    event(c,"nda_accepted",{digest:d.digest});event(c,"module_0_activated");
    bump(c);
    return {result:{token,acceptedAt:d.acceptedAt,first:true,language:d.document.language}};
  });
  // Once acceptance is stored, a notification failure must never revoke access.
  let accessEmailState="queued";
  try {
    if(result.first)await sendWorkflowEmail(result.token,"access");
    accessEmailState=(await getRawCandidate(result.token))?.onboarding?.accessEmail?.state||"queued";
  } catch { /* admin can retry the durable job */ }
  return {acceptedAt:result.acceptedAt,language:result.language,accessEmailState};
}

export function cleanCandidate(candidate) {
  const c={candidateId:String(candidate?.candidateId||"").trim(),name:String(candidate?.name||"").trim(),
    email:String(candidate?.email||"").trim(),course:languageCode(candidate?.course),language:languageCode(candidate?.language||"en"),
    expiresAt:String(candidate?.expiresAt||"").trim(),
    modules:Array.isArray(candidate?.modules)?candidate.modules.map(m=>({slug:String(m?.slug||"").trim(),title:String(m?.title||"").trim()})).filter(m=>m.slug&&m.title):[]};
  if(!c.candidateId||!c.name||!c.course||!Number.isFinite(Date.parse(c.expiresAt)))fail("Candidate ID, name, course and valid expiry are required.");
  if(!["en","fr"].includes(c.language))fail("Language must be EN or FR.");
  if(c.name.length>250||c.email.length>320||c.candidateId.length>100||c.course.length>80||c.modules.length>200)fail("Candidate fields exceed permitted length.");
  if(c.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email))fail("Invalid email address.");
  if(new Set(c.modules.map(m=>m.slug)).size!==c.modules.length)fail("Duplicate module slugs.");
  return c;
}
