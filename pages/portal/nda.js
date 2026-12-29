// Standalone page: no analytics or third-party scripts should be added here.
import Head from "next/head";
import { useEffect,useRef,useState } from "react";

async function ndaRequest(body) {
  const response=await fetch("/api/portal/nda",{method:"POST",headers:{"Content-Type":"application/json"},cache:"no-store",credentials:"same-origin",body:JSON.stringify(body)});
  const data=await response.json().catch(()=>({}));
  if(!response.ok||!data.ok)throw new Error(data.error||"Request failed");
  return data;
}

export default function CandidateNda() {
  const codeRef=useRef("");
  const submitRef=useRef(false);
  const [doc,setDoc]=useState(null),[digest,setDigest]=useState("");
  const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[agree,setAgree]=useState(false),[error,setError]=useState("");
  const [accepted,setAccepted]=useState(null),[mailState,setMailState]=useState("");
  const [initialModuleCount,setInitialModuleCount]=useState(null);
  useEffect(()=>{
    let active=true;
    const code=window.location.hash.slice(1);
    codeRef.current=code;
    if(!code){setError("Open the unique link in your ICSI email. / Ouvrez le lien unique de votre courriel ICSI.");setLoading(false);return;}
    ndaRequest({action:"view",code}).then(d=>{
      if(!active)return;
      setDoc(d.document);setDigest(d.digest);setAccepted(d.acceptedAt||null);setInitialModuleCount(d.initialModuleCount);
    }).catch(()=>{if(active)setError("This link is invalid or expired. Please contact ICSI. / Ce lien est invalide ou expiré. Veuillez contacter l’ICSI.");})
      .finally(()=>{if(active)setLoading(false);});
    return()=>{active=false;};
  },[]);
  const fr=doc?.language==="fr";
  async function accept(e){
    e.preventDefault();
    if(!agree||!doc||submitRef.current||accepted)return;
    submitRef.current=true;setBusy(true);setError("");
    try{
      const data=await ndaRequest({action:"accept",code:codeRef.current,agreed:true,digest});
      setAccepted(data.acceptedAt);setMailState(data.accessEmailState);setInitialModuleCount(data.initialModuleCount);
      if(typeof window!=="undefined")window.scrollTo({top:0,behavior:"auto"});
    }catch{
      setError(fr?"Impossible de confirmer l’acceptation. Réessayez ou contactez l’ICSI.":"Unable to confirm acceptance. Please try again or contact ICSI.");
    }finally{submitRef.current=false;setBusy(false);}
  }
  return <main className="nda-page" lang={fr?"fr":"en"}>
    <Head><title>ICSI | Confidentiality undertaking</title><meta name="robots" content="noindex,nofollow"/><meta name="referrer" content="no-referrer"/></Head>
    <div className="nda-shell">
      <header className="nda-header"><div className="nda-mark">ICSI</div><div><strong>International Cigar Sommelier Institute</strong><small>{fr?"Administration des candidats · Suisse":"Candidate administration · Switzerland"}</small></div></header>
      {loading?<section className="nda-card"><h1>Loading / Chargement…</h1></section>:error&&!doc?<section className="nda-card"><h1>Link unavailable / Lien indisponible</h1><p role="alert">{error}</p></section>:doc&&accepted?<section className="nda-card nda-success"><span className="nda-check" aria-hidden="true">✓</span><h1>{fr?"Engagement accepté":"Undertaking accepted"}</h1><p>{fr?"Merci, ":"Thank you, "}{doc.candidateName}.</p><p>{fr?(initialModuleCount===6?"Votre acceptation est enregistrée et les modules 0 à 5 vous ont été attribués.":initialModuleCount===1?"Votre acceptation est enregistrée et le module 0 vous a été attribué.":"Votre acceptation est enregistrée."):(initialModuleCount===6?"Your acceptance is recorded and Modules 0–5 have been assigned.":initialModuleCount===1?"Your acceptance is recorded and Module 0 has been assigned.":"Your acceptance is recorded.")}</p><p>{fr?"Vous recevrez vos informations d’accès par courriel. Si vous ne les recevez pas, contactez l’ICSI.":"Your access details are sent separately by email. If you do not receive them, please contact ICSI."}</p>{mailState&&mailState!=="sent"&&<p className="nda-error">{fr?"L’envoi des identifiants reste à confirmer par l’ICSI.":"Access email submission is pending; ICSI can retry it."}</p>}<small>{fr?"Accepté le : ":"Accepted: "}{new Date(accepted).toLocaleString(fr?"fr-CH":"en-GB")}</small></section>:doc&&<section className="nda-card">
        <div className="nda-meta"><span>{fr?"DOCUMENT À ACCEPTER":"DOCUMENT FOR ACCEPTANCE"}</span><span>{doc.language.toUpperCase()}</span></div>
        <h1>{doc.title}</h1>
        <dl className="nda-details"><div><dt>{fr?"Nom complet":"Full name"}</dt><dd>{doc.candidateName}</dd></div><div><dt>{fr?"Identifiant candidat":"Candidate ID"}</dt><dd>{doc.candidateId}</dd></div><div><dt>{fr?"Courriel":"Email"}</dt><dd>{doc.candidateEmail}</dd></div><div><dt>Version</dt><dd>{doc.version}</dd></div></dl>
        <p>{doc.greeting}</p>{doc.intro.map((p,i)=><p key={i}>{p}</p>)}<h2>{doc.lead}</h2>
        <ol>{doc.terms.map((term,i)=><li key={i}>{term}</li>)}</ol><p>{doc.closing}</p>
        <form className="nda-declaration" onSubmit={accept}><h2>{doc.declarationTitle}</h2><label className="nda-consent"><input type="checkbox" required checked={agree} disabled={busy} onChange={e=>setAgree(e.target.checked)}/><span>{doc.declaration}</span></label>
          {error&&<p className="nda-error" role="alert">{error}</p>}
          <button type="submit" disabled={!agree||busy}>{busy?(fr?"Confirmation…":"Confirming…"):(fr?"Accepter et activer ma formation":"Accept and activate my course")}</button>
          <small>{fr?"Votre acceptation sera enregistrée avec la version de ce document et la date de confirmation.":"Your acceptance will be recorded with this document’s version and confirmation time."}</small>
        </form>
      </section>}
      <footer>ICSI® · International Cigar Sommelier Institute</footer>
    </div>
    <style jsx global>{`
    body{margin:0;background:#f5f4f0;color:#222e27;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
    .nda-page *{box-sizing:border-box}.nda-shell{max-width:900px;margin:0 auto;padding:32px 20px 40px}.nda-header{display:flex;gap:15px;align-items:center;margin:0 0 25px}.nda-mark{background:#253d32;color:#dbc99e;font-family:Georgia,serif;letter-spacing:.12em;padding:14px 17px;border-radius:8px}.nda-header small{display:block;color:#68766b;font-size:12px;margin-top:4px}.nda-card{background:white;border:1px solid #e0e4de;border-radius:14px;padding:35px 42px;box-shadow:0 4px 24px #24362a09}.nda-meta{display:flex;justify-content:space-between;font-weight:650;font-size:11px;color:#65766b;letter-spacing:.08em}.nda-page h1{font-family:Georgia,serif;font-size:31px;font-weight:normal;margin:13px 0 20px;line-height:1.25}.nda-page h2{font-size:17px;margin:20px 0 12px}.nda-page p,.nda-page li{font-size:15px;line-height:1.7}.nda-page li{margin:10px 0;padding-left:3px}.nda-details{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:16px;background:#f3f6f2;border-radius:8px;margin-bottom:24px}.nda-details dt{font-size:12px;font-weight:600;color:#68766b}.nda-details dd{margin:4px 0 0;font-size:14px;overflow-wrap:anywhere}.nda-declaration{margin-top:26px;padding:18px;background:#f3f6f2;border:1px solid #d8e2d6;border-radius:10px}.nda-declaration h2{margin-top:0}.nda-consent{display:flex;gap:12px;align-items:flex-start;line-height:1.65;font-size:14px}.nda-consent input{width:20px;height:20px;flex:none;accent-color:#294237;margin-top:3px}.nda-page button{display:block;width:100%;margin:19px 0 9px;border:none;border-radius:8px;background:#294237;color:white;padding:14px;font:inherit;font-weight:650;cursor:pointer}.nda-page button:disabled{opacity:.45;cursor:not-allowed}.nda-page button:focus-visible,.nda-page input:focus-visible{outline:3px solid #bc9d62;outline-offset:3px}.nda-declaration small,.nda-success small{color:#69766c;font-size:12px}.nda-error{color:#a23739}.nda-check{font-size:30px;background:#e4f2e5;color:#246c3e;display:grid;place-items:center;width:62px;height:62px;border-radius:50%}.nda-page footer{text-align:center;font-size:12px;color:#69766c;margin-top:25px}@media(max-width:600px){.nda-shell{padding:18px 12px}.nda-card{padding:20px}.nda-page h1{font-size:25px}.nda-details{grid-template-columns:1fr}.nda-page ol{padding-left:19px}.nda-header strong{font-size:13px}}
    `}</style>
  </main>;
}
export function getServerSideProps({res}){
  res.setHeader("Cache-Control","private, no-store, max-age=0");
  res.setHeader("Referrer-Policy","no-referrer");
  res.setHeader("X-Robots-Tag","noindex, nofollow");
  return {props:{}};
}
