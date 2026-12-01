import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import Layout from "./Layout";
import Seo from "./Seo";
import { pageCopy, courseDetails, SITE_URL } from "../lib/icsiCourses";

const LEVELS = ["I", "II", "III", "IV"];

const detailLabels = {
  en: {
    eyebrow: "ICSI Professional Education", path: "All certifications", audience: "Designed for",
    overview: "About this level", learning: "Course content", result: "Learning outcome",
    duration: "Programme duration", delivery: "Delivery format", fee: "Course fee",
    funded: "Funded by ICSI", enquire: "Enquire about this level",
    related: "Explore the other ICSI levels", prerequisite: "Prerequisites",
    format: { online: "Online, live instructor-led or in person", self: "Online, self-paced", onsite: "In person" },
    durations: { I: "3 hours", II: "8–12 weeks", III: "4–6 weeks", IV: "4 weeks" },
    prerequisiteValue: "At least 2 years of relevant experience",
  },
  fr: {
    eyebrow: "Formation professionnelle ICSI", path: "Toutes les certifications", audience: "Conçu pour",
    overview: "Présentation du niveau", learning: "Contenu de la formation", result: "Objectif pédagogique",
    duration: "Durée du programme", delivery: "Modalités de formation", fee: "Tarif",
    funded: "Financé par ICSI", enquire: "Se renseigner sur ce niveau",
    related: "Découvrir les autres niveaux ICSI", prerequisite: "Prérequis",
    format: { online: "En ligne, en direct avec un formateur, ou en présentiel", self: "En ligne, à votre rythme", onsite: "En présentiel" },
    durations: { I: "3 heures", II: "8 à 12 semaines", III: "4 à 6 semaines", IV: "4 semaines" },
    prerequisiteValue: "Au moins 2 ans d’expérience pertinente",
  },
};


// Level II process is shown only on its dedicated course page.
const levelIIProcess = {
  en: {
    heading: "How Level II Works",
    introduction: "Seven online modules, progressive assessments and personal mentor guidance lead to the final examination and certification decision.",
    steps: [
      { title: "Enrolment and mentor assignment", body: "An ICSI mentor is assigned to each candidate at the start of the course to guide their progression." },
      { title: "Seven structured online modules", body: "The course consists of seven modules. At the end of each module, candidates complete a short online assessment. The next module becomes available after they successfully pass the preceding assessment." },
      { title: "Practical webinar after Module 5", body: "After successfully completing Module 5, the candidate attends a live two-hour webinar with their assigned mentor. The session covers the practical elements of the course and allows the mentor to assess the candidate's proficiency." },
      { title: "Final examination after Module 7", body: "After completing all seven modules, candidates must successfully pass a final examination." },
      { title: "Examination Board review", body: "The ICSI Examination Board reviews the candidate's results and decides whether to issue the ICSI Level II certificate." },
    ],
    benefitsEyebrow: "Upon successful certification",
    benefitsTitle: "Your next steps, supported",
    benefitsIntro: "Successful candidates receive:",
    benefits: [
      "An Amazon gift voucher to help purchase a HumidiMeter device.",
      "One month of complimentary access to the ICSI e-Sommelier mobile application.",
    ],
    footnote: "Certification is subject to successful examination and approval by the ICSI Examination Board.",
  },
  fr: {
    heading: "Déroulement du Niveau II",
    introduction: "Sept modules en ligne, des évaluations progressives et un accompagnement personnalisé par un mentor conduisent à l'examen final et à la décision de certification.",
    steps: [
      { title: "Inscription et attribution d'un mentor", body: "Un mentor ICSI est attribué à chaque candidat dès le début de la formation afin de l'accompagner tout au long de son parcours." },
      { title: "Sept modules structurés en ligne", body: "La formation comprend sept modules. À la fin de chaque module, le candidat passe une courte évaluation en ligne. Le module suivant est accessible après la réussite de cette évaluation." },
      { title: "Webinaire pratique après le module 5", body: "Après avoir réussi le module 5, le candidat participe à un webinaire en direct de deux heures avec son mentor. Cette séance couvre tous les éléments pratiques de la formation et permet au mentor d'évaluer son niveau de maîtrise." },
      { title: "Examen final après le module 7", body: "Après avoir terminé les sept modules, le candidat doit réussir un examen final." },
      { title: "Examen du dossier par le jury", body: "Le jury d'examen de l'ICSI examine les résultats du candidat et décide de la délivrance du certificat ICSI Niveau II." },
    ],
    benefitsEyebrow: "Après obtention de la certification",
    benefitsTitle: "Des outils pour aller plus loin",
    benefitsIntro: "Les candidats certifiés reçoivent :",
    benefits: [
      "Un bon cadeau Amazon pour contribuer à l'achat d'un appareil HumidiMeter.",
      "Un mois d'accès gratuit à l'application mobile ICSI e-Sommelier.",
    ],
    footnote: "La certification est soumise à la réussite de l'examen et à la décision favorable du jury d'examen de l'ICSI.",
  },
};

function makeCourseSchema(level, lang, details, url, labels) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Course",
    "@id": `${url}#course`,
    name: level.title,
    description: level.body,
    url,
    inLanguage: lang,
    courseCode: `ICSI-${level.number}`,
    provider: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "International Cigar Sommelier Institute",
      url: SITE_URL,
    },
    educationalCredentialAwarded: lang === "fr" ? `Certification ICSI Niveau ${level.number}` : `ICSI Level ${level.number} Certification`,
    teaches: level.content || [level.outcome],
    hasCourseInstance: details.modes.map((mode) => ({
      "@type": "CourseInstance",
      courseMode: mode,
      description: `${mode}; ${labels.duration.toLowerCase()}: ${labels.durations[level.number]}`,
    })),
  };
  if (typeof details.priceCHF === "number") {
    schema.offers = {
      "@type": "Offer",
      price: details.priceCHF,
      priceCurrency: "CHF",
      url,
    };
  }
  if (details.prerequisites) schema.coursePrerequisites = labels.prerequisiteValue;
  return schema;
}

export default function CourseDetailPage({ levelNumber }) {
  const { locale } = useRouter();
  const lang = locale === "fr" ? "fr" : "en";
  const labels = detailLabels[lang];
  const level = pageCopy[lang].levels.find((item) => item.number === levelNumber);
  const details = courseDetails[levelNumber];
  const prefix = lang === "fr" ? "/fr" : "";
  const path = `/courses/level-${levelNumber.toLowerCase()}`;
  const url = `${SITE_URL}${prefix}${path}`;
  const seoTitle = `${level.title} | International Cigar Sommelier Institute`;
  const seoDescription = level.body.length > 158 ? `${level.body.slice(0, 155).trimEnd()}…` : level.body;
  const format = levelNumber === "I" ? labels.format.online : levelNumber === "IV" ? labels.format.onsite : labels.format.self;
  const amount = details.funded ? labels.funded : `${details.priceCHF} CHF`;
  const process = levelNumber === "II" ? levelIIProcess[lang] : null;

  return (
    <Layout>
      <Seo title={seoTitle} description={seoDescription} path={path} />
      <Head>
        <script
          key={`icsi-course-${levelNumber.toLowerCase()}-schema`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(makeCourseSchema(level, lang, details, url, labels)).replace(/</g, "\\u003c"),
          }}
        />
      </Head>
      <main className="icsiCourseDetail">
        <section className="icsiDetailHero">
          <div className="icsiDetailContainer">
            <Link href="/courses" locale={lang} className="icsiDetailBack">← {labels.path}</Link>
            <div className="icsiDetailEyebrow">{labels.eyebrow} · {level.label}</div>
            <h1>{level.title}</h1>
            <p className="icsiDetailHeroLead">{level.body}</p>
            <Link
              href={{ pathname: "/contact", query: { program: `level-${levelNumber.toLowerCase()}` } }}
              locale={lang}
              className="icsiDetailPrimary"
            >{labels.enquire}<span aria-hidden="true">→</span></Link>
          </div>
        </section>
        <section className="icsiDetailSummary">
          <div className="icsiDetailContainer icsiDetailFacts">
            <div><span>{labels.duration}</span><strong>{labels.durations[levelNumber]}</strong></div>
            <div><span>{labels.delivery}</span><strong>{format}</strong></div>
            <div><span>{labels.fee}</span><strong>{amount}</strong></div>
          </div>
        </section>
        <section className="icsiDetailBody">
          <div className="icsiDetailContainer icsiDetailGrid">
            <div className="icsiDetailSectionTitle"><span>01</span><h2>{labels.overview}</h2></div>
            <div className="icsiDetailText">
              <h3>{labels.audience}</h3><p>{level.audience}</p>
              <h3>{labels.result}</h3><p>{level.outcome}</p>
              {details.prerequisites && <><h3>{labels.prerequisite}</h3><p>{labels.prerequisiteValue}</p></>}
            </div>
          </div>
        </section>
        {Array.isArray(level.content) && level.content.length > 0 && (
          <section className="icsiDetailBody icsiDetailAlt">
            <div className="icsiDetailContainer icsiDetailGrid">
              <div className="icsiDetailSectionTitle"><span>02</span><h2>{labels.learning}</h2></div>
              <ul className="icsiDetailTopics">{level.content.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          </section>
        )}
        {process && (
          <>
            <section className="icsiDetailBody icsiDetailProcess" aria-labelledby="level-ii-process-title">
              <div className="icsiDetailContainer icsiDetailGrid">
                <div className="icsiDetailSectionTitle">
                  <span>03</span>
                  <h2 id="level-ii-process-title">{process.heading}</h2>
                </div>
                <div>
                  <p className="icsiDetailProcessIntro">{process.introduction}</p>
                  <ol className="icsiDetailProcessSteps">
                    {process.steps.map((step, index) => (
                      <li key={step.title}>
                        <span className="icsiDetailStepIndex">{String(index + 1).padStart(2, "0")}</span>
                        <div><h3>{step.title}</h3><p>{step.body}</p></div>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </section>
            <section className="icsiDetailBenefits" aria-labelledby="level-ii-benefits-title">
              <div className="icsiDetailContainer icsiDetailGrid">
                <div className="icsiDetailSectionTitle">
                  <span>{process.benefitsEyebrow}</span>
                  <h2 id="level-ii-benefits-title">{process.benefitsTitle}</h2>
                </div>
                <div className="icsiDetailBenefitsContent">
                  <p>{process.benefitsIntro}</p>
                  <ul>{process.benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}</ul>
                  <p className="icsiDetailBenefitsNote">{process.footnote}</p>
                  <Link href={{ pathname: "/contact", query: { course: "level-ii" } }} locale={lang} className="icsiDetailPrimary">
                    {labels.enquire}<span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </section>
          </>
        )}
        <section className="icsiDetailLast">
          <div className="icsiDetailContainer">
            <h2>{labels.related}</h2>
            <div className="icsiDetailOther">
              {LEVELS.filter((n) => n !== levelNumber).map((n) => (
                <Link key={n} href={`/courses/level-${n.toLowerCase()}`} locale={lang}>
                  {pageCopy[lang].levels.find((item) => item.number === n).title}<span aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <style jsx global>{`
        .icsiCourseDetail { --ivory:#faf4e8; --ink:#16161f; --crimson:#c0242f; --bordeaux:#601818; --gold:#c8a24a; --lightGold:#e4cb8e; background:var(--ivory); color:var(--ink); }
        .icsiDetailContainer { width:min(1180px, calc(100% - 48px)); margin-inline:auto; }
        .icsiDetailHero { background:var(--ink); color:var(--ivory); padding:65px 0 100px; }
        .icsiDetailBack { color:var(--lightGold); text-decoration:none; font:600 .75rem Inter, sans-serif; letter-spacing:.08em; }
        .icsiDetailBack:hover { text-decoration:underline; }
        .icsiDetailEyebrow { margin-top:85px; font:700 .72rem Inter,sans-serif; letter-spacing:.16em; text-transform:uppercase; color:var(--lightGold); }
        .icsiDetailHero h1 { font:400 clamp(3.4rem,7vw,7.2rem)/.98 "Playfair Display",Georgia,serif; letter-spacing:-.055em; margin:24px 0 0; max-width:950px; }
        .icsiDetailHeroLead { max-width:850px; font:300 clamp(1rem,1.5vw,1.2rem)/1.8 Inter,sans-serif; color:rgba(250,244,232,.8); margin:32px 0 0; }
        .icsiDetailPrimary { display:inline-flex; justify-content:space-between; align-items:center; gap:55px; padding:20px 24px; margin-top:40px; background:var(--ivory); color:var(--ink); text-decoration:none; font:700 .7rem Inter,sans-serif; letter-spacing:.13em; text-transform:uppercase; }
        .icsiDetailPrimary:hover { background:var(--lightGold); }
        .icsiDetailSummary { background:var(--bordeaux); color:var(--ivory); }
        .icsiDetailFacts { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); }
        .icsiDetailFacts>div { padding:35px 25px 40px 0; }
        .icsiDetailFacts>div+div { padding-left:35px; border-left:1px solid rgba(250,244,232,.22); }
        .icsiDetailFacts span { display:block; margin-bottom:14px; color:var(--lightGold); text-transform:uppercase; letter-spacing:.15em; font:700 .65rem Inter,sans-serif; }
        .icsiDetailFacts strong { font:400 clamp(1.2rem,2vw,1.8rem)/1.25 "Playfair Display",Georgia,serif; }
        .icsiDetailBody { padding:100px 0; }
        .icsiDetailAlt { background:#f1e8d9; }
        .icsiDetailGrid { display:grid; grid-template-columns:minmax(220px,.48fr) minmax(0,1fr); gap:clamp(40px,7vw,100px); }
        .icsiDetailSectionTitle>span { font:700 .7rem Inter,sans-serif; color:var(--crimson); }
        .icsiDetailSectionTitle h2,.icsiDetailLast h2 { font:400 clamp(2.2rem,3.8vw,4rem)/1.04 "Playfair Display",Georgia,serif; letter-spacing:-.045em; margin:20px 0 0; }
        .icsiDetailText h3 { margin:0 0 14px; text-transform:uppercase; font:700 .7rem Inter,sans-serif; letter-spacing:.14em; color:var(--bordeaux); }
        .icsiDetailText p { margin:0 0 34px; font:300 1.05rem/1.8 Inter,sans-serif; }
        .icsiDetailTopics { list-style:none; margin:0; padding:0; display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:0 26px; }
        .icsiDetailTopics li { padding:20px 0; border-bottom:1px solid rgba(22,22,31,.2); font:400 1rem/1.5 Inter,sans-serif; }
        .icsiDetailLast { padding:90px 0 110px; }
        .icsiDetailOther { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:16px; margin-top:40px; }
        .icsiDetailOther a { min-height:90px; display:flex; align-items:center; justify-content:space-between; gap:12px; padding:24px; background:var(--bordeaux); color:var(--ivory); text-decoration:none; font:400 1.3rem "Playfair Display",Georgia,serif; }
        .icsiDetailOther a:hover { background:var(--ink); }
        .icsiDetailOther span { color:var(--lightGold); }
        .icsiDetailProcess { background:var(--ivory); }
        .icsiDetailProcessIntro { margin:0 0 35px; max-width:720px; font:300 1.08rem/1.75 Inter,sans-serif; }
        .icsiDetailProcessSteps { list-style:none; margin:0; padding:0; border-top:1px solid rgba(22,22,31,.18); }
        .icsiDetailProcessSteps li { display:grid; grid-template-columns:48px minmax(0,1fr); gap:24px; padding:28px 0; border-bottom:1px solid rgba(22,22,31,.18); }
        .icsiDetailStepIndex { font:400 1.55rem/1 "Playfair Display",Georgia,serif; color:var(--crimson); }
        .icsiDetailProcessSteps h3 { margin:0 0 12px; font:400 clamp(1.3rem,2vw,1.8rem)/1.15 "Playfair Display",Georgia,serif; }
        .icsiDetailProcessSteps p { margin:0; max-width:680px; font:300 .97rem/1.75 Inter,sans-serif; }
        .icsiDetailBenefits { padding:95px 0 105px; background:var(--bordeaux); color:var(--ivory); }
        .icsiDetailBenefits .icsiDetailSectionTitle>span { color:var(--lightGold); text-transform:uppercase; letter-spacing:.12em; }
        .icsiDetailBenefitsContent>p { margin:0 0 20px; font:300 1.05rem/1.7 Inter,sans-serif; }
        .icsiDetailBenefitsContent ul { list-style:none; margin:0; padding:0; border-top:1px solid rgba(250,244,232,.22); }
        .icsiDetailBenefitsContent li { padding:24px 0 24px 28px; position:relative; border-bottom:1px solid rgba(250,244,232,.22); font:400 1rem/1.65 Inter,sans-serif; }
        .icsiDetailBenefitsContent li:before { content:""; position:absolute; top:34px; left:0; width:8px; height:8px; background:var(--gold); }
        .icsiDetailBenefitsContent .icsiDetailBenefitsNote { margin-top:25px; font-size:.82rem; opacity:.75; }
        .icsiDetailBenefits .icsiDetailPrimary { margin-top:16px; }
        @media(max-width:760px) { .icsiDetailHero { padding:40px 0 65px; } .icsiDetailEyebrow { margin-top:50px; } .icsiDetailFacts { grid-template-columns:1fr; } .icsiDetailFacts>div,.icsiDetailFacts>div+div { padding:22px 0; border-left:0; border-bottom:1px solid rgba(250,244,232,.2); } .icsiDetailBody { padding:65px 0; } .icsiDetailGrid,.icsiDetailTopics,.icsiDetailOther { grid-template-columns:1fr; } .icsiDetailLast { padding:65px 0 80px; } }
      `}</style>
    </Layout>
  );
}
