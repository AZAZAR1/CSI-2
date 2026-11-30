import Layout from "../components/Layout";
import Seo from "../components/Seo";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";

// ICSI Testimonials — one source file for EN and FR.
// Editorial draft: 18 November 2026. Add only approved, genuine testimonials.
// IMPORTANT: Do not launch until Vincent's film is licensed for website use
// and at least one additional written testimonial is approved.
const SITE_URL = "https://www.cigarsommelierinstitute.com";
const publication = {
  vincentFilmApproved: false,
  vincentFilmUrl: "", // Only embed an approved, publicly accessible HTTPS video URL.
  credentialImagesApproved: false,
  credentialPhoto: "", // e.g. /img/icsi-credential-approved.jpg
  sealPhoto: "", // e.g. /img/icsi-seal-approved.jpg
  credentialSampleUrl: "", // Verified sample URL, only after approval.
  faqApproved: false,
};

// Example format for APPROVED real quotations only:
// { quote: { en: "Exact quote", fr: "Approved translation" }, name: "Name", role: { en: "Role", fr: "Fonction" }, approved: true }
const testimonials = [];

// Buyer FAQ requires factual answers and explicit approval before publishing.
// Six entries only, once validated; never insert fabricated promises.
const approvedFaq = [];

const copy = {
  en: {
    seoTitle: "ICSI Testimonials | Professional Cigar Education & Certification",
    seoDescription: "Discover the competencies, certification pathway and candidate perspectives behind ICSI's science-led cigar sommelier education.",
    kicker: "ICSI · Professional recognition",
    heroTitle: "Qualified to advise",
    heroLead: "The International Cigar Sommelier Institute (ICSI) certifies the people who advise on cigars, through examined training built on the Cigar Peak-Flavor System®.",
    summaryKicker: "The programme in brief",
    summaryTitle: "Certification. Foundation to advanced.",
    facts: [
      { title: "Study format", value: "Structured study with assessment at each level." },
      { title: "Admission", value: "By application. Each candidate is reviewed before enrolment." },
      { title: "At completion", value: "An examined designation and a credential that can be verified publicly." },
    ],
    abilityKicker: "The professional standard",
    abilityTitle: "What a certified sommelier can do",
    abilityLead: "After certification:",
    abilities: [
      "Read a Cigar Blend by its performance family, and advise from that rather than from preference.",
      "Set conditioning by the blend and the objective, and distinguish smoking readiness from storage conditions.",
      "Predict peak-flavor performance instead of estimating it.",
      "Pair across wine, whisky, rum, cognac, beer, cocktails, tea and coffee, with a reason that can be stated to a guest.",
      "Offer a comparable blend when the one a guest asks for is unavailable.",
      "Hold one standard across a team, so the experience does not depend on who is on shift.",
    ],
    filmKicker: "In their words",
    filmTitle: "Vincent Houssin",
    filmCaption: "Candidate film — included once written website-use permission is confirmed.",
    quotesKicker: "Candidate perspectives",
    quotesTitle: "What candidates say",
    credentialKicker: "The qualification",
    credentialTitle: "The credential",
    credentialPoints: [
      "An examined designation, issued by an independent institute, and a digital credential a guest or an employer can verify.",
      "The method: the Cigar Peak-Flavor System®, ICSI's measurement methodology for combustion, moisture equilibrium and pairing.",
      "The institute: Swiss, independent and credential-issuing. ICSI certifies people and venues, and sells no cigars.",
    ],
    credentialImageAlt: "ICSI physical professional credential and seal",
    sealImageAlt: "ICSI credential seal",
    viewCredential: "View sample digital credential",
    enquiryKicker: "Your pathway",
    enquiryTitle: "Discover the ICSI certification pathway.",
    enquiryLead: "Explore the foundation or progress into professional practice. Every application is reviewed individually.",
    levelOne: "Enquire about Level I",
    levelTwo: "Enquire about Level II",
    faqKicker: "Before applying",
    faqTitle: "Frequently asked questions",
  },
  fr: {
    seoTitle: "Témoignages ICSI | Formation et certification de sommelier du cigare",
    seoDescription: "Découvrez les compétences, le parcours de certification et les témoignages des candidats à la formation professionnelle ICSI.",
    kicker: "ICSI · Reconnaissance professionnelle",
    heroTitle: "Qualifié pour conseiller",
    heroLead: "L'International Cigar Sommelier Institute (ICSI) certifie les professionnels du conseil en cigare grâce à une formation évaluée fondée sur le Cigar Peak-Flavor System®.",
    summaryKicker: "Le programme en bref",
    summaryTitle: "Certification. Des fondamentaux à la maîtrise avancée.",
    facts: [
      { title: "Format d'étude", value: "Un parcours structuré avec une évaluation à chaque niveau." },
      { title: "Admission", value: "Sur candidature. Chaque dossier est examiné avant l'inscription." },
      { title: "À l'issue du parcours", value: "Une qualification évaluée et un certificat pouvant être vérifié publiquement." },
    ],
    abilityKicker: "Le standard professionnel",
    abilityTitle: "Les compétences d'un sommelier certifié",
    abilityLead: "Après certification :",
    abilities: [
      "Analyser un blend selon sa famille de performance et conseiller sur cette base plutôt que selon les préférences personnelles.",
      "Adapter le conditionnement au blend et à l'objectif, en distinguant la préparation à la dégustation des conditions de conservation.",
      "Anticiper la performance aromatique optimale plutôt que de l'estimer.",
      "Établir des accords avec les vins, whiskies, rhums, cognacs, bières, cocktails, thés et cafés, en les expliquant au client.",
      "Proposer un blend comparable lorsque celui demandé est indisponible.",
      "Appliquer un standard commun à toute l'équipe, indépendamment du personnel en service.",
    ],
    filmKicker: "Paroles de candidats",
    filmTitle: "Vincent Houssin",
    filmCaption: "Film du candidat — publication soumise à son autorisation écrite pour le site.",
    quotesKicker: "Paroles de candidats",
    quotesTitle: "Ce que disent les candidats",
    credentialKicker: "La qualification",
    credentialTitle: "Le certificat",
    credentialPoints: [
      "Une qualification évaluée délivrée par un institut indépendant, accompagnée d'un certificat numérique vérifiable par un client ou un employeur.",
      "La méthode : le Cigar Peak-Flavor System®, méthodologie de mesure ICSI appliquée à la combustion, à l'équilibre hydrique et aux accords.",
      "L'institut : suisse, indépendant et organisme de certification. ICSI certifie des personnes et des établissements sans vendre de cigares.",
    ],
    credentialImageAlt: "Certificat professionnel physique ICSI et sceau",
    sealImageAlt: "Sceau du certificat ICSI",
    viewCredential: "Voir un exemple de certificat numérique",
    enquiryKicker: "Votre parcours",
    enquiryTitle: "Découvrez le parcours de certification ICSI.",
    enquiryLead: "Débutez par les fondamentaux ou développez votre pratique professionnelle. Chaque candidature est examinée individuellement.",
    levelOne: "Se renseigner sur le Niveau I",
    levelTwo: "Se renseigner sur le Niveau II",
    faqKicker: "Avant de candidater",
    faqTitle: "Questions fréquentes",
  },
};

export default function Testimonials() {
  const { locale } = useRouter();
  const lang = (locale || "en").toLowerCase() === "fr" ? "fr" : "en";
  const c = copy[lang];
  const pageUrl = `${SITE_URL}${lang === "fr" ? "/fr" : ""}/testimonials`;
  const visibleTestimonials = testimonials.filter((item) => item.approved && item.quote?.[lang] && item.name);
  const showFilm = publication.vincentFilmApproved && /^https:\/\//.test(publication.vincentFilmUrl);
  const showCredentialPhoto = publication.credentialImagesApproved && publication.credentialPhoto && publication.sealPhoto;
  const showFaq = publication.faqApproved && approvedFaq.length === 6 && approvedFaq.every((item) => item.question?.[lang] && item.answer?.[lang]);
  const schema = {
    "@context": "https://schema.org", "@type": "WebPage", "@id": `${pageUrl}#webpage`,
    url: pageUrl, name: c.seoTitle, description: c.seoDescription, inLanguage: lang,
    publisher: { "@type": "Organization", name: "International Cigar Sommelier Institute", url: SITE_URL },
  };

  return (
    <Layout>
      <Seo title={c.seoTitle} description={c.seoDescription} path="/testimonials" />
      <Head><script type="application/ld+json" key="testimonials-webpage-jsonld" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} /></Head>
      <main className={`icsiTestimonials lang-${lang}`}>
        <section className="testimonialsHero">
          <div className="testimonialsWrap testimonialsHeroGrid">
            <span className="testimonialsKicker">{c.kicker}</span>
            <div><h1>{c.heroTitle}</h1><p className="testimonialsLead">{c.heroLead}</p></div>
          </div>
        </section>

        <section className="testimonialsSection">
          <div className="testimonialsWrap testimonialsEditorial">
            <div><span className="testimonialsKicker crimson">{c.summaryKicker}</span><span className="testimonialsIndex">01</span></div>
            <div><h2>{c.summaryTitle}</h2><div className="testimonialsFacts">{c.facts.map((fact) => <article key={fact.title}><h3>{fact.title}</h3><p>{fact.value}</p></article>)}</div></div>
          </div>
        </section>

        <section className="testimonialsSection testimonialsSectionBorder">
          <div className="testimonialsWrap testimonialsEditorial">
            <div><span className="testimonialsKicker crimson">{c.abilityKicker}</span><span className="testimonialsIndex">02</span></div>
            <div><h2>{c.abilityTitle}</h2><p className="testimonialsSublead">{c.abilityLead}</p><ol className="testimonialsAbilities">{c.abilities.map((ability, i) => <li key={ability}><span>{String(i + 1).padStart(2, "0")}</span><p>{ability}</p></li>)}</ol></div>
          </div>
        </section>

        {showFilm && (
          <section className="testimonialsFilm"><div className="testimonialsWrap"><span className="testimonialsKicker gold">{c.filmKicker}</span><h2>{c.filmTitle}</h2><div className="testimonialsVideo"><iframe src={publication.vincentFilmUrl} title={c.filmTitle} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" /></div></div></section>
        )}

        {visibleTestimonials.length > 0 && (
          <section className="testimonialsSection"><div className="testimonialsWrap testimonialsEditorial"><div><span className="testimonialsKicker crimson">{c.quotesKicker}</span><span className="testimonialsIndex">03</span></div><div><h2>{c.quotesTitle}</h2><div className="testimonialsQuotes">{visibleTestimonials.map((entry, i) => <figure key={`${entry.name}-${i}`}><blockquote>“{entry.quote[lang]}”</blockquote><figcaption>{entry.name}{entry.role?.[lang] ? ` · ${entry.role[lang]}` : ""}</figcaption></figure>)}</div></div></div></section>
        )}

        <section className="testimonialsSection testimonialsSectionBorder">
          <div className="testimonialsWrap testimonialsEditorial">
            <div><span className="testimonialsKicker crimson">{c.credentialKicker}</span><span className="testimonialsIndex">04</span></div>
            <div><h2>{c.credentialTitle}</h2><div className="testimonialsCredentialGrid"><div className="testimonialsCredentialText">{c.credentialPoints.map((point) => <p key={point}>{point}</p>)}{publication.credentialSampleUrl && <a className="testimonialsTextLink" href={publication.credentialSampleUrl} target="_blank" rel="noopener noreferrer">{c.viewCredential} →</a>}</div>{showCredentialPhoto && <div className="testimonialsCredentialMedia"><img src={publication.credentialPhoto} alt={c.credentialImageAlt} loading="lazy" /><img src={publication.sealPhoto} alt={c.sealImageAlt} loading="lazy" /></div>}</div></div>
          </div>
        </section>

        <section className="testimonialsEnquiry">
          <div className="testimonialsWrap testimonialsEditorial"><div><span className="testimonialsKicker gold">{c.enquiryKicker}</span></div><div><h2>{c.enquiryTitle}</h2><p>{c.enquiryLead}</p><div className="testimonialsButtons"><Link href={{ pathname: "/contact", query: { course: "level-i" } }} locale={lang}>{c.levelOne}<span aria-hidden="true">→</span></Link><Link href={{ pathname: "/contact", query: { course: "level-ii" } }} locale={lang}>{c.levelTwo}<span aria-hidden="true">→</span></Link></div></div></div>
        </section>

        {showFaq && <section className="testimonialsSection"><div className="testimonialsWrap testimonialsEditorial"><div><span className="testimonialsKicker crimson">{c.faqKicker}</span></div><div><h2>{c.faqTitle}</h2><div className="testimonialsFaq">{approvedFaq.map((faq) => <details key={faq.question[lang]}><summary>{faq.question[lang]}</summary><p>{faq.answer[lang]}</p></details>)}</div></div></div></section>}
      </main>
      <style jsx global>{`
        .icsiTestimonials{--ivory:#faf4e8;--ink:#16161f;--crimson:#c0242f;--bordeaux:#601818;--gold:#c8a24a;--lightgold:#e4cb8e;background:var(--ivory);color:var(--ink)}
        .icsiTestimonials *{box-sizing:border-box}.testimonialsWrap{width:min(1180px,calc(100% - 48px));margin:0 auto}.testimonialsKicker{display:block;font:700 .67rem/1.5 Inter,system-ui,sans-serif;text-transform:uppercase;letter-spacing:.19em;color:var(--ink)}.testimonialsKicker.crimson{color:var(--crimson)}.testimonialsKicker.gold{color:var(--lightgold)}
        .icsiTestimonials h1,.icsiTestimonials h2,.icsiTestimonials h3{font-family:"Playfair Display",Georgia,serif;font-weight:400;letter-spacing:-.047em}.icsiTestimonials p{font:300 1rem/1.75 Inter,system-ui,sans-serif}.testimonialsHero{padding:clamp(70px,9vw,135px) 0;border-top:1px solid rgba(22,22,31,.12)}.testimonialsHeroGrid,.testimonialsEditorial{display:grid;grid-template-columns:minmax(175px,.3fr) minmax(0,1fr);gap:clamp(45px,7vw,105px)}.testimonialsHeroGrid>.testimonialsKicker{padding-top:13px}.testimonialsHero h1{font-size:clamp(3.5rem,7vw,7.4rem);line-height:.96;margin:0;max-width:13ch}.testimonialsLead{max-width:730px;margin:40px 0 0;font-size:clamp(1.08rem,1.4vw,1.22rem)!important;color:rgba(22,22,31,.76)}
        .testimonialsSection{padding:clamp(73px,9vw,125px) 0}.testimonialsSectionBorder{border-top:1px solid rgba(22,22,31,.13)}.testimonialsIndex{display:block;font:400 2rem "Playfair Display",Georgia,serif;color:var(--gold);margin-top:25px}.icsiTestimonials h2{font-size:clamp(2.4rem,4.4vw,5rem);line-height:1.03;margin:0 0 36px;max-width:18ch}.testimonialsFacts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-top:1px solid rgba(22,22,31,.2)}.testimonialsFacts article{padding:25px 24px 4px 0}.testimonialsFacts h3{font-size:1.35rem;margin:0 0 17px}.testimonialsFacts p{font-size:.9rem;color:rgba(22,22,31,.72)}.testimonialsSublead{margin:0 0 25px;color:rgba(22,22,31,.73)}
        .testimonialsAbilities{margin:0;padding:0;list-style:none;border-top:1px solid rgba(22,22,31,.15)}.testimonialsAbilities li{display:grid;grid-template-columns:50px 1fr;gap:22px;align-items:start;border-bottom:1px solid rgba(22,22,31,.15);padding:22px 0}.testimonialsAbilities span{font:400 1.4rem "Playfair Display",Georgia,serif;color:var(--gold)}.testimonialsAbilities p{margin:0;max-width:740px}.testimonialsFilm{padding:clamp(75px,9vw,128px) 0;background:var(--ink);color:var(--ivory)}.testimonialsFilm h2{margin:20px 0 36px}.testimonialsVideo{aspect-ratio:16/9;width:100%;background:#080808}.testimonialsVideo iframe{display:block;border:0;width:100%;height:100%}
        .testimonialsQuotes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}.testimonialsQuotes figure{margin:0;border-top:1px solid rgba(22,22,31,.2);padding:30px 12px 20px 0}.testimonialsQuotes blockquote{font:400 1.55rem/1.5 "Playfair Display",Georgia,serif;margin:0 0 30px}.testimonialsQuotes figcaption{font:700 .7rem/1.5 Inter,system-ui,sans-serif;letter-spacing:.09em;text-transform:uppercase}.testimonialsCredentialGrid{display:grid;grid-template-columns:1fr;gap:40px}.testimonialsCredentialText p{border-top:1px solid rgba(22,22,31,.14);padding-top:20px;color:rgba(22,22,31,.75)}.testimonialsCredentialMedia{display:grid;grid-template-columns:2fr 1fr;gap:20px}.testimonialsCredentialMedia img{display:block;width:100%;height:auto;object-fit:contain}.testimonialsTextLink{font:700 .75rem Inter,system-ui,sans-serif;color:var(--bordeaux)}
        .testimonialsEnquiry{padding:clamp(80px,9vw,130px) 0;background:var(--bordeaux);color:var(--ivory)}.testimonialsEnquiry p{max-width:660px;color:rgba(250,244,232,.75)}.testimonialsButtons{display:flex;flex-wrap:wrap;gap:16px;margin-top:35px}.testimonialsButtons a{display:flex;justify-content:space-between;align-items:center;gap:30px;min-height:62px;min-width:245px;padding:18px 23px;background:var(--ivory);color:var(--bordeaux);font:800 .69rem/1.35 Inter,system-ui,sans-serif;text-transform:uppercase;letter-spacing:.1em;text-decoration:none}.testimonialsButtons a:hover{background:var(--lightgold)}.testimonialsButtons span{font-size:1.3rem}.testimonialsFaq details{padding:22px 0;border-bottom:1px solid rgba(22,22,31,.2)}.testimonialsFaq summary{font:600 1rem/1.5 Inter,system-ui,sans-serif;cursor:pointer}.testimonialsFaq p{color:rgba(22,22,31,.72)}
        @media(max-width:900px){.testimonialsHeroGrid,.testimonialsEditorial{grid-template-columns:1fr;gap:30px}.testimonialsFacts{grid-template-columns:1fr}.testimonialsFacts article{border-bottom:1px solid rgba(22,22,31,.15)}.testimonialsQuotes{grid-template-columns:1fr}}@media(max-width:600px){.testimonialsWrap{width:calc(100% - 32px)}.testimonialsHero{padding:58px 0 76px}.testimonialsHero h1{font-size:clamp(3rem,13vw,5rem)}.testimonialsButtons{flex-direction:column}.testimonialsButtons a{width:100%;min-width:0}.testimonialsCredentialMedia{grid-template-columns:1fr}}
      `}</style>
    </Layout>
  );
}
