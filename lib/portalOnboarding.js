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
// Use the existing admin CCS catalogue for the initial six module display titles.
const CCS_INITIAL_TITLES = {
  en: [
    "Module 1 - Combustion Science",
    "Module 2 - Water Activity & Relative Humidity",
    "Module 3 - Peak-Flavour Framework",
    "Module 4 - RH Families",
    "Module 5 - Cap-Foot Diagnostics",
  ],
  fr: [
    "Module 1 - Science de la combustion",
    "Module 2 - Activité de l’eau et humidité relative",
    "Module 3 - Cadre de la saveur optimale (Peak-Flavour)",
    "Module 4 - Familles d’humidité relative",
    "Module 5 - Diagnostic de la tête et du pied",
  ],
};
function isLevelII(c) { return String(c.course || "").trim().toLowerCase() === "ccs"; }
function initialModules(c) {
  const first = c.onboarding.firstModule;
  if (!first || first.slug !== "module-0" || typeof first.title !== "string" || !first.title.trim()) {
    fail("Initial module configuration is unavailable.", 500);
  }
  const titles = isLevelII(c) ? CCS_INITIAL_TITLES[c.language] : [];
  if (!Array.isArray(titles)) fail("Initial module language is not supported.", 500);
  return [{ ...first }, ...titles.map((title, i) => ({ slug: "module-" + (i + 1), title }))];
}
function initialModuleCount(c) {
  const o = c.onboarding;
  // Historical activations granted only Module 0. Preserve that history even
  // if an admin has subsequently added or removed modules.
  if (o.activatedAt) return Array.isArray(o.activatedModules) ? o.activatedModules.length : 1;
  return isLevelII(c) ? 6 : 1;
}
function initialModuleLabel(c) {
  return initialModuleCount(c) === 6 ? "Modules 0-5" : "Module 0";
}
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
function job(from, recipient, subject, text, html) {
  // Save the complete provider payload so retries remain byte-stable.
  // Plain text remains available for clients that cannot display HTML.
  return { id: crypto.randomUUID(), createdAt: timestamp(), state: "queued",
    payload: { from, to: [recipient], subject, text, ...(html ? { html } : {}) }, sentAt: null, providerId: null, lastError: null, attempts: 0 };
}
function escapeEmailHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[ch]));
}
function paymentEmailHtml(text, paymentLink) {
  // Keep the exact configured HTTPS Stripe URL as both the link destination
  // and the visible label. Recipient-side link protection may still wrap
  // the destination; we do not attempt to disable or evade that protection.
  const safeLink = escapeEmailHtml(paymentLink);
  return "<html><body>" + text.split("\n\n").map(paragraph =>
    '<p style="margin:0 0 16px;line-height:1.5">' +
    paragraph.split("\n").map(line => line === paymentLink
      ? '<a href="' + safeLink + '">' + safeLink + '</a>'
      : escapeEmailHtml(line)).join("<br>") + "</p>"
  ).join("") + "</body></html>";
}
function event(candidate, type, extra={}) {
  candidate.onboarding.events.push({ type, at: timestamp(), ...extra });
}
function bump(candidate) { candidate.revision = (candidate.revision || 0) + 1; }
function paymentJob(c) {
  const o = c.onboarding, fr = c.language === "fr";
  // Human-facing course name only. Keep the stored "ccs" code for PDF
  // paths, payment configuration, progress and authorization.
  const courseName = c.course.toLowerCase() === "ccs"
    ? "ICSI Level II"
    : "ICSI " + c.course.toUpperCase();
  const rateLabel = fr
    ? (o.payment.rate === "standard" ? "Standard" : "Préférentiel")
    : (o.payment.rate === "standard" ? "Standard" : "Discounted");

  const text = fr
    ? [
        "Bonjour " + c.name + ",",
        "Merci d’avoir choisi l’International Cigar Sommelier Institute (ICSI®). Nous sommes ravis de vous accueillir au sein de notre formation " + courseName + " et de vous accompagner tout au long de votre parcours vers la certification.",
        "Tarif d’inscription : " + rateLabel,
        "Pour poursuivre votre inscription, veuillez régler vos frais de formation via le lien de paiement sécurisé Stripe ci-dessous :\n" + o.payment.link,
        "Dès confirmation de votre paiement par notre équipe, vous recevrez votre engagement personnalisé de confidentialité et de respect de la propriété intellectuelle à accepter électroniquement.",
        "Une fois cet engagement accepté, votre accès au portail candidat sera activé et vous pourrez commencer votre formation avec " + (isLevelII(c) ? "les modules 0 à 5" : "le Module 0") + ".",
        "Si vous avez la moindre question avant de commencer, notre équipe se tient à votre disposition.",
        "Cordialement,\nL’équipe ICSI",
      ].join("\n\n")
    : [
        "Dear " + c.name + ",",
        "Thank you for choosing the International Cigar Sommelier Institute (ICSI®). We are delighted to welcome you to our " + courseName + " programme and look forward to accompanying you on your journey towards certification.",
        "Enrolment rate: " + rateLabel,
        "To proceed with your enrolment, please complete your payment using the secure Stripe link below:\n" + o.payment.link,
        "Once our team has confirmed your payment, you will receive your personalised Confidentiality & Intellectual Property Undertaking for electronic acceptance.",
        "Following your acceptance, your candidate portal will be activated and you will be able to begin your studies with " + initialModuleLabel(c) + ".",
        "If you have any questions before getting started, our team will be happy to assist.",
        "Kind regards,\nThe ICSI Team",
      ].join("\n\n");

  return job(o.from, c.email, fr
    ? "Bienvenue – " + courseName + " | Inscription et prochaines étapes"
    : "Welcome to " + courseName + " – Enrolment and next steps", text, paymentEmailHtml(text, o.payment.link));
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
  // Course-specific copy only: keep the activation and all other enrolment
  // transitions unchanged. The Admin Team remains responsible for assessments,
  // mentor assignment and subsequent module release.
  if (isLevelII(c) && initialModuleCount(c) === 6) {
    const text = fr
      ? [
          "Bonjour " + c.name + ",",
          "Merci d’avoir accepté votre engagement de confidentialité. Votre inscription à la formation ICSI Level II est désormais finalisée et vous avez accès aux modules 0 à 5.",
          "Portail candidat : " + o.base + "/portal/login",
          "Jeton d’accès : " + token,
          "Conservez ce jeton confidentiel. Si votre date de validité est dépassée, contactez l’ICSI.",
          "Notre équipe administrative vous transmettra prochainement les liens vers les évaluations en ligne de chaque module et vous attribuera un mentor qui vous accompagnera tout au long de votre formation.",
          "Une fois les modules 0 à 5 terminés et les évaluations correspondantes réussies, une session pratique en visioconférence sera organisée avec votre mentor. À ce stade, les modules 6 et 7 seront mis à votre disposition.",
          "N’hésitez pas à contacter notre équipe administrative pour toute question. Nous nous réjouissons de vous accompagner dans votre parcours vers la certification.",
          "Cordialement,\nL’équipe ICSI",
        ].join("\n\n")
      : [
          "Dear " + c.name + ",",
          "Thank you for accepting your confidentiality undertaking. Your enrolment in the ICSI Level II programme is now complete and you have access to Modules 0-5.",
          "Candidate portal: " + o.base + "/portal/login",
          "Access token: " + token,
          "Keep this token confidential. If your access validity date has passed, please contact ICSI.",
          "Our Admin Team will shortly send you the online assessment links for each module and assign your course mentor, who will support you throughout your programme.",
          "Once you have completed Modules 0-5 and successfully passed the corresponding assessments, a practical live video conference will be organised with your mentor. At this stage, Modules 6 and 7 will be made available to you.",
          "Please do not hesitate to contact our Admin Team should you have any questions. We look forward to supporting you on your journey towards certification.",
          "Kind regards,\nThe ICSI Team",
        ].join("\n\n");
    return job(o.from,c.email,fr?"ICSI – Accès à votre formation":"ICSI – Candidate portal access",text);
  }
  const text = fr ?
    ["Bonjour "+c.name+",","Merci d’avoir accepté votre engagement de confidentialité. Votre inscription ICSI est maintenant finalisée. " + (initialModuleCount(c) === 6 ? "Les modules 0 à 5 vous ont été attribués." : "Le Module 0 vous a été attribué."),"Portail candidat : "+o.base+"/portal/login","Jeton d’accès : "+token,"Conservez ce jeton confidentiel. Si votre date de validité est dépassée, contactez l’équipe ICSI.","Cordialement,\nL’équipe ICSI"].join("\n\n") :
    ["Dear "+c.name+",","Thank you for accepting your confidentiality undertaking. Your ICSI enrolment is now complete and " + (initialModuleCount(c) === 6 ? "Modules 0-5 have been assigned to you." : "Module 0 has been assigned to you."),"Candidate portal: "+o.base+"/portal/login","Access token: "+token,"Keep this token confidential. If your access validity date has passed, please contact ICSI.","Kind regards,\nThe ICSI Team"].join("\n\n");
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
      accessEmail:publicJob(o.accessEmail),activatedAt:o.activatedAt||null,initialModuleCount:initialModuleCount(c),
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
  return {document:d.document,digest:d.digest,acceptedAt:d.acceptedAt,initialModuleCount:initialModuleCount(match[1])};
}
export async function acceptNda(code, agreed, presentedDigest) {
  if(agreed!==true)fail("Explicit acceptance is required.");
  const id=parseCode(code);
  const result=await mutateCandidatesMap((map)=>{
    const match=findNda(map,id);
    if(!match)fail("Invalid or expired NDA link.",404);
    const [token,c]=match,o=c.onboarding,d=validateNda(c,id);
    if(!equal(presentedDigest,d.digest))fail("Document changed. Reopen the link and review the NDA.",409);
    if(d.acceptedAt) return {changed:false,result:{token,acceptedAt:d.acceptedAt,first:false,language:d.document.language,initialModuleCount:initialModuleCount(c)}};
    d.acceptedAt=timestamp();d.acceptance={acceptedAt:d.acceptedAt,candidateName:d.document.candidateName,
      candidateEmail:d.document.candidateEmail,candidateId:d.document.candidateId,version:d.document.version,
      digest:d.digest,method:"explicit_confirmation_via_email_link"};
    o.stage="active";o.activatedAt=d.acceptedAt;
    c.modules=initialModules(c);
    o.activatedModules=c.modules.map(m=>m.slug);
    o.accessEmail=accessJob(c,token);
    event(c,"nda_accepted",{digest:d.digest});
    event(c,"initial_modules_activated",{modules:[...o.activatedModules]});
    bump(c);
    return {result:{token,acceptedAt:d.acceptedAt,first:true,language:d.document.language,initialModuleCount:initialModuleCount(c)}};
  });
  // Once acceptance is stored, a notification failure must never revoke access.
  let accessEmailState="queued";
  try {
    if(result.first)await sendWorkflowEmail(result.token,"access");
    accessEmailState=(await getRawCandidate(result.token))?.onboarding?.accessEmail?.state||"queued";
  } catch { /* admin can retry the durable job */ }
  return {acceptedAt:result.acceptedAt,language:result.language,initialModuleCount:result.initialModuleCount,accessEmailState};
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
