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
        @media(max-width:760px) { .icsiDetailHero { padding:40px 0 65px; } .icsiDetailEyebrow { margin-top:50px; } .icsiDetailFacts { grid-template-columns:1fr; } .icsiDetailFacts>div,.icsiDetailFacts>div+div { padding:22px 0; border-left:0; border-bottom:1px solid rgba(250,244,232,.2); } .icsiDetailBody { padding:65px 0; } .icsiDetailGrid,.icsiDetailTopics,.icsiDetailOther { grid-template-columns:1fr; } .icsiDetailLast { padding:65px 0 80px; } }
      `}</style>
    </Layout>
  );
}
