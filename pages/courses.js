import Layout from "../components/Layout";
import Seo from "../components/Seo";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import { pageCopy, courseDetails, SITE_URL } from "../lib/icsiCourses";




function buildOverviewItemList(levels, lang) {
  const prefix = lang === "fr" ? "/fr" : "";
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${SITE_URL}${prefix}/courses#course-pathway`,
    name: lang === "fr" ? "Parcours de formation ICSI" : "ICSI Professional Education Pathway",
    itemListElement: levels.map((level, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: level.title,
      url: `${SITE_URL}${prefix}/courses/level-${level.number.toLowerCase()}`,
    })),
  };
}

function LevelCard({ level, c, lang }) {
  const [contentOpen, setContentOpen] = useState(false);
  const hasContent = Array.isArray(level.content) && level.content.length > 0;

  return (
    <article className={`courseLevelCard level-${level.number.toLowerCase()}`}>
      <div className="courseLevelTop">
        <div className="courseLevelNumber">{level.number}</div>
        <div className="courseLevelMeta">
          <span className="courseLevelLabel">{level.label}</span>
          <span className="courseLevelAudience">{level.audience}</span>
        </div>
      </div>

      <div className="courseLevelBody">
        <h3><Link href={`/courses/level-${level.number.toLowerCase()}`} locale={lang} className="courseLevelDetailLink">{level.title}</Link></h3>
        <p>{level.body}</p>
        <p className="courseLevelPrice"><strong>{c.priceLabel}:</strong> {courseDetails[level.number].funded ? (lang === "fr" ? "Financé par ICSI" : "ICSI funded") : `${courseDetails[level.number].priceCHF} CHF`}</p>

        <div className="courseLevelOutcome">
          <span>{c.outcomeLabel}</span>
          <p>{level.outcome}</p>
        </div>

        {hasContent && (
          <div className={`courseContentAccordion ${contentOpen ? "is-open" : ""}`}>
            <button
              type="button"
              className="courseContentToggle"
              onClick={() => setContentOpen((open) => !open)}
              aria-expanded={contentOpen}
            >
              <span>{c.courseContentLabel}</span>
              <span className="courseContentToggleIcon" aria-hidden="true">
                {contentOpen ? "−" : "+"}
              </span>
            </button>

            <div className="courseContentPanel" hidden={!contentOpen}>
              <ul className="courseContentList">
                {level.content.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      <Link href={`/courses/level-${level.number.toLowerCase()}`} locale={lang} className="courseLevelViewDetails">
        {lang === "fr" ? "Découvrir le programme" : "Explore this level"} <span aria-hidden="true">→</span>
      </Link>

      <Link
        href={{ pathname: "/contact", query: { program: `level-${level.number.toLowerCase()}` } }}
        locale={lang}
        className="courseLevelCta"
      >
        <span>{c.levelCta}</span>
        <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}

export default function Courses() {
  const { locale } = useRouter();
  const lang = (locale || "en").toLowerCase();
  const c = pageCopy[lang] || pageCopy.en;

  return (
    <Layout>
      <Seo title={c.seoTitle} description={c.seoDescription} path="/courses" />

      <Head>
        <script
          key="icsi-course-overview-itemlist-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildOverviewItemList(c.levels, lang)).replace(/</g, "\\u003c"),
          }}
        />
      </Head>

      <div className={`coursesPage lang-${lang}`}>
        <section className="coursesHero">
          <div className="container coursesHeroInner">
            <div className="coursesHeroGrid">
              <div className="coursesHeroMeta">
                <span className="coursesEyebrow">{c.kicker}</span>
                <span className="coursesHeroRule" aria-hidden="true" />
              </div>

              <div className="coursesHeroContent">
                <h1>
                  <span>{c.titleLine1}</span>
                  <span>{c.titleLine2}</span>
                  <em>{c.titleLine3}</em>
                </h1>
                <p>{c.intro}</p>

                <a href="#levels" className="coursesPrimaryCta">
                  <span>{c.heroCta}</span>
                  <span aria-hidden="true">↓</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="coursesProgressionBand" aria-label={c.pathwayTitle}>
          <div className="container coursesProgressionInner">
            {c.levels.map((level, index) => (
              <div className="coursesProgressionStep" key={level.number}>
                <span className="progressionNumber">{level.number}</span>
                <span className="progressionLabel">{level.label}</span>
                {index < c.levels.length - 1 && (
                  <span className="progressionArrow" aria-hidden="true">→</span>
                )}
              </div>
            ))}
          </div>
        </section>

        <main>
          <section className="coursesPathwayIntro">
            <div className="container coursesEditorialGrid">
              <div className="coursesSectionMeta">
                <span className="coursesEyebrow crimson">{c.pathwayEyebrow}</span>
                <span className="coursesSectionIndex">01</span>
              </div>

              <div className="coursesSectionContent">
                <h2>{c.pathwayTitle}</h2>
                <p className="coursesSectionLead">{c.pathwayLead}</p>
              </div>
            </div>
          </section>

          <section id="levels" className="coursesLevelsSection">
            <div className="container">
              <div className="coursesLevelGrid">
                {c.levels.map((level) => (
                  <LevelCard key={level.number} level={level} c={c} lang={lang} />
                ))}
              </div>
            </div>
          </section>

          <section className="coursesChooser">
            <div className="container coursesChooserGrid">
              <div>
                <span className="coursesEyebrow gold">{c.chooseEyebrow}</span>
                <h2>{c.chooseTitle}</h2>
              </div>

              <div className="coursesChooserBody">
                <p>{c.chooseBody}</p>
                <Link
                  href={{ pathname: "/contact", query: { inquiry: "education-pathway" } }}
                  locale={lang}
                  className="coursesLightCta"
                >
                  <span>{c.chooseCta}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </section>

          <section className="coursesStandard">
            <div className="container coursesEditorialGrid">
              <div className="coursesSectionMeta">
                <span className="coursesEyebrow crimson">{c.standardEyebrow}</span>
                <span className="coursesSectionIndex">02</span>
              </div>

              <div className="coursesSectionContent">
                <h2>{c.standardTitle}</h2>
                <p className="coursesSectionLead">{c.standardLead}</p>

                <div className="coursesPillars">
                  {c.pillars.map((pillar) => (
                    <article className="coursesPillar" key={pillar.number}>
                      <span>{pillar.number}</span>
                      <h3>{pillar.title}</h3>
                      <p>{pillar.body}</p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="coursesFinalCta">
            <div className="container coursesFinalGrid">
              <div>
                <span className="coursesEyebrow light">{c.finalEyebrow}</span>
                <h2>{c.finalTitle}</h2>
              </div>

              <div className="coursesFinalBody">
                <p>{c.finalBody}</p>
                <div className="coursesFinalActions">
                  <Link
                    href={{ pathname: "/contact", query: { inquiry: "education-pathway" } }}
                    locale={lang}
                    className="coursesFinalPrimary"
                  >
                    <span>{c.finalPrimary}</span>
                    <span aria-hidden="true">→</span>
                  </Link>

                  <Link href="/contact" locale={lang} className="coursesFinalSecondary">
                    <span>{c.finalSecondary}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>

      <style jsx global>{`
        .coursesPage {
          --ivory: #faf4e8;
          --ink: #16161f;
          --crimson: #c0242f;
          --bordeaux: #601818;
          --gold: #c8a24a;
          --light-gold: #e4cb8e;
          background: var(--ivory);
          color: var(--ink);
        }

        .coursesPage .coursesHero {
          background: var(--ivory);
          border-top: 1px solid rgba(22, 22, 31, 0.1);
        }

        .coursesPage .coursesHeroInner {
          padding-top: clamp(56px, 7vw, 105px);
          padding-bottom: clamp(70px, 9vw, 130px);
        }

        .coursesPage .coursesHeroGrid {
          display: grid;
          grid-template-columns: minmax(180px, 0.32fr) minmax(0, 1fr);
          gap: clamp(48px, 7vw, 110px);
          align-items: start;
        }

        .coursesPage .coursesHeroMeta {
          padding-top: 12px;
        }

        .coursesPage .coursesEyebrow {
          display: block;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 0.68rem;
          line-height: 1.4;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          font-weight: 700;
          color: var(--ink);
        }

        .coursesPage .coursesEyebrow.crimson {
          color: var(--crimson);
        }

        .coursesPage .coursesEyebrow.gold {
          color: var(--light-gold);
        }

        .coursesPage .coursesEyebrow.light {
          color: var(--light-gold);
        }

        .coursesPage .coursesHeroRule {
          display: block;
          width: 56px;
          height: 1px;
          margin-top: 26px;
          background: var(--crimson);
        }

        .coursesPage .coursesHeroContent h1,
        .coursesPage .coursesSectionContent h2,
        .coursesPage .coursesChooser h2,
        .coursesPage .coursesFinalCta h2,
        .coursesPage .courseLevelBody h3,
        .coursesPage .coursesPillar h3 {
          font-family: "Playfair Display", Georgia, serif;
          font-weight: 400;
        }

        .coursesPage .coursesHeroContent h1 {
          margin: 0;
          max-width: 12ch;
          font-size: clamp(3.25rem, 6vw, 6.7rem);
          line-height: 0.92;
          letter-spacing: -0.055em;
          color: var(--ink);
        }

        .coursesPage .coursesHeroContent h1 span,
        .coursesPage .coursesHeroContent h1 em {
          display: block;
        }

        .coursesPage .coursesHeroContent h1 em {
          margin-top: 0.08em;
          color: var(--bordeaux);
          font-weight: 400;
        }

        .coursesPage .coursesHeroContent > p {
          max-width: 760px;
          margin: 42px 0 0;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: clamp(1rem, 1.25vw, 1.18rem);
          line-height: 1.75;
          font-weight: 300;
          color: rgba(22, 22, 31, 0.76);
        }

        .coursesPage .coursesPrimaryCta {
          display: inline-flex;
          align-items: center;
          justify-content: space-between;
          gap: 34px;
          min-width: 300px;
          margin-top: 36px;
          padding: 18px 20px;
          border: 1px solid var(--ink);
          color: var(--ink);
          background: transparent;
          text-decoration: none;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 0.7rem;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          font-weight: 700;
          transition: background 0.2s ease, color 0.2s ease;
        }

        .coursesPage .coursesPrimaryCta:hover {
          background: var(--ink);
          color: var(--ivory);
        }

        .coursesPage .coursesProgressionBand {
          background: var(--ink);
          color: var(--ivory);
        }

        .coursesPage .coursesProgressionInner {
          min-height: 112px;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          align-items: stretch;
        }

        .coursesPage .coursesProgressionStep {
          position: relative;
          display: flex;
          align-items: center;
          gap: 18px;
          padding: 28px 34px;
          border-left: 1px solid rgba(250, 244, 232, 0.16);
        }

        .coursesPage .coursesProgressionStep:last-child {
          border-right: 1px solid rgba(250, 244, 232, 0.16);
        }

        .coursesPage .progressionNumber {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 2.2rem;
          line-height: 1;
          color: var(--light-gold);
        }

        .coursesPage .progressionLabel {
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 0.61rem;
          line-height: 1.4;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          font-weight: 700;
          color: rgba(250, 244, 232, 0.72);
        }

        .coursesPage .progressionArrow {
          position: absolute;
          right: -9px;
          z-index: 2;
          font-size: 1.25rem;
          color: var(--gold);
        }

        .coursesPage .coursesPathwayIntro,
        .coursesPage .coursesStandard {
          padding: clamp(76px, 9vw, 130px) 0;
        }

        .coursesPage .coursesEditorialGrid {
          display: grid;
          grid-template-columns: minmax(170px, 0.3fr) minmax(0, 1fr);
          gap: clamp(48px, 7vw, 110px);
        }

        .coursesPage .coursesSectionMeta {
          position: relative;
          padding-top: 8px;
        }

        .coursesPage .coursesSectionIndex {
          display: block;
          margin-top: 30px;
          font-family: "Playfair Display", Georgia, serif;
          font-size: 2rem;
          color: var(--gold);
        }

        .coursesPage .coursesSectionContent h2,
        .coursesPage .coursesChooser h2,
        .coursesPage .coursesFinalCta h2 {
          margin: 0;
          max-width: 17ch;
          font-size: clamp(2.35rem, 4.2vw, 4.8rem);
          line-height: 0.98;
          letter-spacing: -0.045em;
        }

        .coursesPage .coursesSectionLead {
          max-width: 760px;
          margin: 32px 0 0;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: clamp(1rem, 1.2vw, 1.14rem);
          line-height: 1.75;
          font-weight: 300;
          color: rgba(22, 22, 31, 0.74);
        }

        .coursesPage .coursesLevelsSection {
          padding: 0 0 clamp(86px, 10vw, 145px);
        }

        .coursesPage .coursesLevelGrid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          border-top: 1px solid rgba(22, 22, 31, 0.18);
          border-left: 1px solid rgba(22, 22, 31, 0.18);
        }

        .coursesPage .courseLevelCard {
          min-height: 520px;
          display: flex;
          flex-direction: column;
          padding: clamp(30px, 4vw, 54px);
          border-right: 1px solid rgba(22, 22, 31, 0.18);
          border-bottom: 1px solid rgba(22, 22, 31, 0.18);
          background: rgba(250, 244, 232, 0.7);
        }

        .coursesPage .courseLevelCard.level-iv {
          background: var(--bordeaux);
          color: var(--ivory);
        }

        .coursesPage .courseLevelTop {
          display: grid;
          grid-template-columns: 78px 1fr;
          gap: 22px;
          align-items: start;
        }

        .coursesPage .courseLevelNumber {
          font-family: "Playfair Display", Georgia, serif;
          font-size: clamp(3rem, 5vw, 5.2rem);
          line-height: 0.85;
          color: var(--gold);
        }

        .coursesPage .courseLevelLabel {
          display: block;
          margin-bottom: 14px;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 0.62rem;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          font-weight: 800;
          color: var(--crimson);
        }

        .coursesPage .courseLevelCard.level-iv .courseLevelLabel {
          color: var(--light-gold);
        }

        .coursesPage .courseLevelAudience {
          display: block;
          max-width: 36ch;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 0.78rem;
          line-height: 1.55;
          font-weight: 500;
          color: rgba(22, 22, 31, 0.62);
        }

        .coursesPage .courseLevelCard.level-iv .courseLevelAudience {
          color: rgba(250, 244, 232, 0.66);
        }

        .coursesPage .courseLevelBody {
          margin-top: 52px;
        }

        .coursesPage .courseLevelBody h3 {
          margin: 0;
          font-size: clamp(2rem, 3vw, 3.35rem);
          line-height: 1;
          letter-spacing: -0.04em;
        }

        .coursesPage .courseLevelBody .courseLevelPrice {
          margin-top: 16px;
          font-weight: 500;
        }

        .coursesPage .courseLevelBody > p {
          max-width: 58ch;
          margin: 26px 0 0;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 0.96rem;
          line-height: 1.72;
          font-weight: 300;
          color: rgba(22, 22, 31, 0.72);
        }

        .coursesPage .courseLevelCard.level-iv .courseLevelBody > p {
          color: rgba(250, 244, 232, 0.76);
        }

        .coursesPage .courseLevelOutcome {
          margin-top: 32px;
          padding-top: 22px;
          border-top: 1px solid rgba(22, 22, 31, 0.14);
        }

        .coursesPage .courseLevelCard.level-iv .courseLevelOutcome {
          border-color: rgba(250, 244, 232, 0.2);
        }

        .coursesPage .courseLevelOutcome > span {
          display: block;
          margin-bottom: 9px;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 0.58rem;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          font-weight: 800;
          color: var(--crimson);
        }

        .coursesPage .courseLevelCard.level-iv .courseLevelOutcome > span {
          color: var(--light-gold);
        }

        .coursesPage .courseLevelOutcome p {
          margin: 0;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 0.86rem;
          line-height: 1.65;
          color: rgba(22, 22, 31, 0.68);
        }

        .coursesPage .courseLevelCard.level-iv .courseLevelOutcome p {
          color: rgba(250, 244, 232, 0.72);
        }

        .coursesPage .courseContentAccordion {
          margin-top: 28px;
          border-top: 1px solid rgba(22, 22, 31, 0.14);
          border-bottom: 1px solid rgba(22, 22, 31, 0.14);
        }

        .coursesPage .courseLevelCard.level-iv .courseContentAccordion {
          border-color: rgba(250, 244, 232, 0.2);
        }

        .coursesPage .courseContentToggle {
          width: 100%;
          min-height: 52px;
          padding: 14px 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          border: 0;
          background: transparent;
          color: var(--ink);
          cursor: pointer;
          text-align: left;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 0.62rem;
          line-height: 1.2;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          font-weight: 800;
        }

        .coursesPage .courseLevelCard.level-iv .courseContentToggle {
          color: var(--ivory);
        }

        .coursesPage .courseContentToggle:hover {
          color: var(--crimson);
        }

        .coursesPage .courseLevelCard.level-iv .courseContentToggle:hover {
          color: var(--light-gold);
        }

        .coursesPage .courseContentToggleIcon {
          flex: 0 0 auto;
          font-family: "Playfair Display", Georgia, serif;
          font-size: 1.35rem;
          line-height: 1;
          font-weight: 400;
          color: var(--gold);
        }

        .coursesPage .courseContentPanel {
          padding: 0 0 18px;
        }

        .coursesPage .courseContentList {
          margin: 0;
          padding: 2px 0 0 18px;
          display: grid;
          gap: 8px;
        }

        .coursesPage .courseContentList li {
          padding-left: 4px;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 0.82rem;
          line-height: 1.5;
          font-weight: 300;
          color: rgba(22, 22, 31, 0.72);
        }

        .coursesPage .courseLevelCard.level-iv .courseContentList li {
          color: rgba(250, 244, 232, 0.76);
        }

        .coursesPage .courseLevelCta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          margin-top: auto;
          padding-top: 34px;
          color: var(--ink);
          text-decoration: none;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 0.65rem;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          font-weight: 800;
          border-top: 1px solid rgba(22, 22, 31, 0.2);
        }

        .coursesPage .courseLevelCard.level-iv .courseLevelCta {
          color: var(--ivory);
          border-color: rgba(250, 244, 232, 0.24);
        }

        .coursesPage .courseLevelCta:hover {
          color: var(--crimson);
        }

        .coursesPage .courseLevelCard.level-iv .courseLevelCta:hover {
          color: var(--light-gold);
        }

        .coursesPage .coursesChooser {
          padding: clamp(70px, 8vw, 115px) 0;
          background: var(--ink);
          color: var(--ivory);
        }

        .coursesPage .coursesChooserGrid,
        .coursesPage .coursesFinalGrid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(340px, 0.65fr);
          gap: clamp(60px, 9vw, 140px);
          align-items: end;
        }

        .coursesPage .coursesChooser h2 {
          margin-top: 24px;
          color: var(--ivory);
        }

        .coursesPage .coursesChooserBody p,
        .coursesPage .coursesFinalBody p {
          margin: 0;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 0.98rem;
          line-height: 1.75;
          font-weight: 300;
        }

        .coursesPage .coursesChooserBody p {
          color: rgba(250, 244, 232, 0.72);
        }

        .coursesPage .coursesLightCta {
          display: inline-flex;
          align-items: center;
          justify-content: space-between;
          gap: 32px;
          min-width: 280px;
          margin-top: 30px;
          padding: 17px 0 10px;
          border-bottom: 1px solid var(--light-gold);
          color: var(--ivory);
          text-decoration: none;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 0.68rem;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          font-weight: 700;
        }

        .coursesPage .coursesLightCta:hover {
          color: var(--light-gold);
        }

        .coursesPage .coursesPillars {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          margin-top: 66px;
          border-top: 1px solid rgba(22, 22, 31, 0.16);
          border-left: 1px solid rgba(22, 22, 31, 0.16);
        }

        .coursesPage .coursesPillar {
          min-height: 260px;
          padding: 30px;
          border-right: 1px solid rgba(22, 22, 31, 0.16);
          border-bottom: 1px solid rgba(22, 22, 31, 0.16);
        }

        .coursesPage .coursesPillar > span {
          display: block;
          margin-bottom: 42px;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 0.65rem;
          letter-spacing: 0.16em;
          font-weight: 800;
          color: var(--crimson);
        }

        .coursesPage .coursesPillar h3 {
          margin: 0;
          font-size: clamp(1.45rem, 2.1vw, 2.05rem);
          line-height: 1.05;
          letter-spacing: -0.03em;
        }

        .coursesPage .coursesPillar p {
          margin: 18px 0 0;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 0.88rem;
          line-height: 1.68;
          font-weight: 300;
          color: rgba(22, 22, 31, 0.68);
        }

        .coursesPage .coursesFinalCta {
          padding: clamp(72px, 9vw, 125px) 0;
          background: var(--bordeaux);
          color: var(--ivory);
        }

        .coursesPage .coursesFinalCta h2 {
          margin-top: 24px;
          color: var(--ivory);
        }

        .coursesPage .coursesFinalBody p {
          color: rgba(250, 244, 232, 0.75);
        }

        .coursesPage .coursesFinalActions {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          margin-top: 30px;
        }

        .coursesPage .coursesFinalPrimary,
        .coursesPage .coursesFinalSecondary {
          display: inline-flex;
          align-items: center;
          justify-content: space-between;
          gap: 28px;
          min-width: 220px;
          padding: 16px 18px;
          text-decoration: none;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 0.64rem;
          letter-spacing: 0.13em;
          text-transform: uppercase;
          font-weight: 800;
        }

        .coursesPage .coursesFinalPrimary {
          background: var(--ivory);
          color: var(--bordeaux);
          border: 1px solid var(--ivory);
        }

        .coursesPage .coursesFinalSecondary {
          color: var(--ivory);
          border: 1px solid rgba(250, 244, 232, 0.5);
        }

        .coursesPage .coursesFinalPrimary:hover {
          background: var(--light-gold);
          border-color: var(--light-gold);
        }

        .coursesPage .coursesFinalSecondary:hover {
          border-color: var(--light-gold);
          color: var(--light-gold);
        }


        .coursesPage .courseLevelDetailLink { color: inherit; text-decoration: none; }
        .coursesPage .courseLevelDetailLink:hover { color: var(--crimson); }
        .coursesPage .courseLevelCard.level-iv .courseLevelDetailLink:hover { color: var(--light-gold); }
        .coursesPage .courseLevelViewDetails {
          display: flex; align-items: center; justify-content: space-between; gap: 16px;
          margin-top: auto; padding: 24px 0 12px; color: var(--bordeaux);
          font-family: Inter, ui-sans-serif, system-ui, sans-serif; font-size: 0.68rem;
          text-decoration: none; text-transform: uppercase; font-weight: 800; letter-spacing: 0.12em;
        }
        .coursesPage .courseLevelCard.level-iv .courseLevelViewDetails { color: var(--light-gold); }
        .coursesPage .courseLevelViewDetails:hover { text-decoration: underline; }

        @media (max-width: 1000px) {
          .coursesPage .coursesHeroGrid,
          .coursesPage .coursesEditorialGrid {
            grid-template-columns: 150px minmax(0, 1fr);
            gap: 48px;
          }

          .coursesPage .coursesProgressionStep {
            padding: 24px 20px;
          }

          .coursesPage .coursesChooserGrid,
          .coursesPage .coursesFinalGrid {
            grid-template-columns: 1fr 1fr;
            gap: 56px;
          }
        }

        @media (max-width: 760px) {
          .coursesPage .coursesHeroGrid,
          .coursesPage .coursesEditorialGrid,
          .coursesPage .coursesChooserGrid,
          .coursesPage .coursesFinalGrid {
            grid-template-columns: 1fr;
            gap: 34px;
          }

          .coursesPage .coursesHeroMeta {
            display: flex;
            align-items: center;
            gap: 20px;
          }

          .coursesPage .coursesHeroRule {
            width: 42px;
            margin-top: 0;
          }

          .coursesPage .coursesHeroContent h1 {
            max-width: 11ch;
            font-size: clamp(2.8rem, 12vw, 4.6rem);
          }

          .coursesPage .coursesHeroContent > p {
            margin-top: 30px;
          }

          .coursesPage .coursesProgressionInner {
            grid-template-columns: repeat(2, 1fr);
          }

          .coursesPage .coursesProgressionStep:nth-child(3) {
            border-top: 1px solid rgba(250, 244, 232, 0.16);
          }

          .coursesPage .coursesProgressionStep:nth-child(4) {
            border-top: 1px solid rgba(250, 244, 232, 0.16);
          }

          .coursesPage .progressionArrow {
            display: none;
          }

          .coursesPage .coursesLevelGrid,
          .coursesPage .coursesPillars {
            grid-template-columns: 1fr;
          }

          .coursesPage .courseLevelCard {
            min-height: 0;
          }

          .coursesPage .coursesChooserGrid,
          .coursesPage .coursesFinalGrid {
            align-items: start;
          }
        }

        @media (max-width: 520px) {
          .coursesPage .coursesHeroInner {
            padding-top: 48px;
            padding-bottom: 66px;
          }

          .coursesPage .coursesPrimaryCta,
          .coursesPage .coursesLightCta {
            width: 100%;
            min-width: 0;
          }

          .coursesPage .coursesProgressionInner {
            grid-template-columns: 1fr;
          }

          .coursesPage .coursesProgressionStep {
            border-right: 1px solid rgba(250, 244, 232, 0.16);
            border-top: 1px solid rgba(250, 244, 232, 0.16);
          }

          .coursesPage .coursesProgressionStep:first-child {
            border-top: 0;
          }

          .coursesPage .courseLevelTop {
            grid-template-columns: 58px 1fr;
          }

          .coursesPage .courseLevelBody {
            margin-top: 38px;
          }

          .coursesPage .coursesFinalPrimary,
          .coursesPage .coursesFinalSecondary {
            width: 100%;
          }
        }
      `}</style>
    </Layout>
  );
}

