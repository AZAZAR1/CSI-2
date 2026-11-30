import Layout from "../components/Layout";
import Seo from "../components/Seo";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";

// A single bilingual page, following the locale pattern in pages/courses.js.
// Editorial content follows the marketing draft dated 18 November 2026.
const pageCopy = {
  en: {
    seoTitle: "Ideal Cigar Humidity: Range, Temperature and Flavor | ICSI",
    seoDescription: "What is the ideal cigar humidity? The commonly cited range, why it varies by blend, and how moisture shapes combustion and flavor.",
    eyebrow: "ICSI · Cigar Science",
    h1: "Ideal Cigar Humidity and Peak Flavor",
    intro: "Ideal cigar humidity is usually quoted as a single figure. In practice, the right level depends on the blend. Moisture governs how a cigar ignites, how hot it burns and which aromas it releases, so a few points of relative humidity can separate a coherent cigar from a muted one.",
    navigationLabel: "On this page",
    overview: {
      heading: "What Is the Ideal Humidity for Cigars?",
      text: "The range most often cited is 65 to 70% relative humidity (RH), with the “70/70” convention, 70% RH at about 21°C (70°F), as the common reference. It is a sound starting point for a humidor, applied to every cigar alike.",
      followup: "Tobacco leaf is hygroscopic: it continuously exchanges moisture with the surrounding air until it reaches equilibrium. That equilibrium directly influences:",
      items: ["Burn temperature stability", "Combustion efficiency", "Smoke density", "Volatile compound activation", "Aromatic clarity"],
      conclusion: "Each blend family has a narrow window in which these factors align and flavor expression becomes coherent and balanced. The general range is the baseline; the blend sets the target."
    },
    blend: {
      heading: "Why One Humidity Figure Does Not Fit Every Blend",
      text: "Blends differ in leaf composition, construction and blend architecture, and each responds to moisture in its own way. A level that lets one blend burn evenly and release its full aromatic profile can leave another sharp or subdued. Treating humidity as a blend-specific setting, rather than a fixed rule, is what makes performance repeatable."
    },
    temperature: {
      heading: "Temperature and Humidity Work Together",
      text: "Relative humidity describes moisture in relation to temperature. Warmer air holds more water, so the same RH reading at two different temperatures leaves the leaf with different moisture content. Conditioning therefore considers both together, and a stable temperature matters as much as the humidity reading itself."
    },
    flavor: {
      heading: "How Humidity Affects Cigar Flavor",
      intro: "Many combustion issues trace back to moisture equilibrium rather than construction.",
      tooWet: "Over-conditioned cigars",
      tooWetText: "When tobacco holds excess moisture, ignition energy is diverted toward evaporating water. Combustion temperature drops, which can lead to:",
      tooWetItems: ["Uneven burn", "Tunneling", "Repeated relights", "Muted flavor output"],
      tooDry: "Under-conditioned cigars",
      tooDryText: "When moisture is too low, combustion accelerates beyond the blend's optimal thermal profile. This can produce:",
      tooDryItems: ["Sharp or harsh smoke", "Excess heat", "Compressed flavor development", "Structural cracking"],
      conclusion: "In both cases the root cause is thermodynamic imbalance rather than tobacco quality."
    },
    ammonia: {
      heading: "Ammonia and Environmental Calibration",
      text: "Ammonia is a natural byproduct of tobacco fermentation and dissipates as a cigar ages. When combustion temperature and moisture activation are misaligned, ammonia compounds can be released more aggressively while smoking, perceived as throat irritation, nasal sharpness or chemical notes. In these cases the cause is often environmental calibration rather than insufficient aging."
    },
    timing: {
      heading: "Peak Flavor Timing",
      intro: "Peak flavor occurs when:",
      items: ["Leaf moisture reaches blend-specific equilibrium", "Combustion temperature stabilizes", "Volatile compounds activate within controlled thresholds", "Smoke chemistry aligns with nasal perception"],
      conclusion: "The window is narrow. When it is reached, the cigar moves from fragmented notes to a structured aromatic profile."
    },
    cpfs: {
      label: "The ICSI method",
      heading: "The Cigar Peak-Flavor System®",
      intro: "The International Cigar Sommelier Institute (ICSI) applies a structured conditioning framework, the Cigar Peak-Flavor System® (CPFS). Rather than applying one humidity figure to every cigar, CPFS evaluates:",
      items: ["Leaf hygroscopic equilibrium", "Temperature-humidity coupling", "Pre-heat zone behavior", "Volatile activation thresholds", "Blend architecture"],
      conclusion: "The objective is repeatable combustion stability and predictable aromatic expression across blend families.",
      cta: "Explore the Cigar Peak-Flavor System®"
    },
    faqTitle: "Frequently Asked Questions",
    faq: [
      { question: "What is the ideal humidity for cigars?", answer: "The commonly cited range is 65 to 70% RH. Within it, the right level depends on the blend, since each blend family has its own window for even combustion and full flavor." },
      { question: "Does temperature matter as much as humidity?", answer: "Yes. Relative humidity is measured against temperature, so the same reading at a different temperature changes the moisture in the leaf. Both are set together." },
      { question: "How does humidity affect cigar flavor?", answer: "Too much moisture lowers combustion temperature and mutes flavor; too little speeds combustion and produces harsh, compressed smoke. Balanced moisture lets volatile compounds activate as the blend intends." },
      { question: "What causes a cigar to tunnel or need relighting?", answer: "Most often, excess moisture. Ignition energy goes into evaporating water instead of sustaining combustion." }
    ],
    learn: {
      label: "Professional education",
      heading: "Learn It in Practice",
      text: "Level I, Foundation & Humidor Support, builds a disciplined foundation in cigar knowledge, care and appreciation, and is where the ICSI pathway begins.",
      cta: "Enquire about Level I"
    }
  },
  fr: {
    seoTitle: "Humidité idéale du cigare : température et saveurs | ICSI",
    seoDescription: "Quelle est l’humidité idéale pour un cigare ? Découvrez la plage habituelle, les différences entre blends et les effets sur la combustion et les arômes.",
    eyebrow: "ICSI · Science du cigare",
    h1: "Humidité idéale du cigare et expression aromatique optimale",
    intro: "L’humidité idéale du cigare est souvent résumée à un seul chiffre. En pratique, le niveau approprié dépend du blend. L’humidité détermine la façon dont le cigare s’allume, la température à laquelle il brûle et les arômes qu’il libère. Quelques points d’humidité relative peuvent ainsi séparer un cigare harmonieux d’un cigare aux saveurs atténuées.",
    navigationLabel: "Sur cette page",
    overview: {
      heading: "Quelle est l’humidité idéale pour les cigares ?",
      text: "La plage la plus souvent citée est de 65 à 70 % d’humidité relative (HR). La convention « 70/70 », soit 70 % HR à environ 21 °C (70 °F), sert de référence courante. Elle constitue un point de départ pour un humidor lorsqu’on applique une même consigne à tous les cigares.",
      followup: "La feuille de tabac est hygroscopique : elle échange continuellement de l’humidité avec l’air ambiant jusqu’à atteindre l’équilibre. Cet équilibre influe directement sur :",
      items: ["La stabilité de la température de combustion", "L’efficacité de la combustion", "La densité de la fumée", "L’activation des composés volatils", "La netteté des arômes"],
      conclusion: "Chaque famille de blends possède une fenêtre étroite dans laquelle ces facteurs s’accordent et où l’expression aromatique devient cohérente et équilibrée. La plage générale constitue une référence ; le blend détermine la cible."
    },
    blend: {
      heading: "Pourquoi une seule valeur d’humidité ne convient pas à tous les blends",
      text: "Les blends diffèrent par leur composition en feuilles, leur construction et leur architecture. Chacun réagit différemment à l’humidité. Un niveau permettant à un blend de brûler régulièrement et de révéler l’ensemble de ses arômes peut rendre un autre trop vif ou trop discret. Considérer l’humidité comme un réglage propre au blend, plutôt que comme une règle fixe, permet de rendre la performance reproductible."
    },
    temperature: {
      heading: "Température et humidité agissent ensemble",
      text: "L’humidité relative exprime la teneur en vapeur d’eau de l’air par rapport à sa température. L’air chaud peut contenir davantage de vapeur d’eau : une même lecture d’HR à deux températures différentes peut donc correspondre à des états d’humidité distincts dans la feuille. Le conditionnement prend en compte les deux paramètres, et la stabilité de la température est aussi importante que la valeur d’humidité affichée."
    },
    flavor: {
      heading: "Comment l’humidité influence les saveurs du cigare",
      intro: "De nombreux problèmes de combustion sont liés à l’équilibre hydrique plutôt qu’à la construction.",
      tooWet: "Cigares trop humidifiés",
      tooWetText: "Lorsque le tabac retient trop d’humidité, une partie de l’énergie d’allumage sert à évaporer l’eau. La température de combustion baisse, ce qui peut entraîner :",
      tooWetItems: ["Une combustion irrégulière", "Une combustion en tunnel", "Des rallumages fréquents", "Une expression aromatique atténuée"],
      tooDry: "Cigares insuffisamment humidifiés",
      tooDryText: "Lorsque l’humidité est trop faible, la combustion s’accélère au-delà du profil thermique optimal du blend. Cela peut provoquer :",
      tooDryItems: ["Une fumée vive ou agressive", "Une chaleur excessive", "Un développement aromatique comprimé", "Des fissures dans la structure du cigare"],
      conclusion: "Dans les deux cas, la cause fondamentale est un déséquilibre thermodynamique plutôt que la qualité du tabac."
    },
    ammonia: {
      heading: "Ammoniac et calibration de l’environnement",
      text: "L’ammoniac est un sous-produit naturel de la fermentation du tabac qui se dissipe à mesure que le cigare vieillit. Lorsque la température de combustion et l’activation liée à l’humidité sont déséquilibrées, des composés ammoniacaux peuvent être libérés plus intensément pendant la dégustation et provoquer une irritation de la gorge, une sensation piquante dans le nez ou des notes chimiques. Dans ces situations, la cause tient souvent à la calibration de l’environnement plutôt qu’à un vieillissement insuffisant."
    },
    timing: {
      heading: "À quel moment les saveurs atteignent-elles leur apogée ?",
      intro: "L’expression aromatique optimale apparaît lorsque :",
      items: ["L’humidité des feuilles atteint un équilibre propre au blend", "La température de combustion se stabilise", "Les composés volatils s’activent dans des seuils contrôlés", "La chimie de la fumée s’accorde avec la perception nasale"],
      conclusion: "Cette fenêtre est étroite. Lorsqu’elle est atteinte, le cigare passe de notes fragmentées à un profil aromatique structuré."
    },
    cpfs: {
      label: "La méthode ICSI",
      heading: "Le Cigar Peak-Flavor System®",
      intro: "L’International Cigar Sommelier Institute (ICSI) applique un cadre structuré de conditionnement : le Cigar Peak-Flavor System® (CPFS). Plutôt que d’imposer la même valeur d’humidité à tous les cigares, le CPFS évalue :",
      items: ["L’équilibre hygroscopique des feuilles", "L’interaction température-humidité", "Le comportement de la zone de préchauffage", "Les seuils d’activation des composés volatils", "L’architecture du blend"],
      conclusion: "L’objectif est une combustion stable et reproductible, ainsi qu’une expression aromatique prévisible pour les différentes familles de blends.",
      cta: "Découvrir le Cigar Peak-Flavor System®"
    },
    faqTitle: "Questions fréquentes",
    faq: [
      { question: "Quelle est l’humidité idéale pour les cigares ?", answer: "La plage couramment citée est de 65 à 70 % HR. À l’intérieur de cette plage, le niveau approprié dépend du blend : chaque famille possède sa propre fenêtre pour une combustion régulière et une expression aromatique complète." },
      { question: "La température compte-t-elle autant que l’humidité ?", answer: "Oui. L’humidité relative dépend de la température. Une même valeur mesurée à une température différente peut donc modifier l’équilibre hydrique des feuilles. Les deux paramètres doivent être considérés ensemble." },
      { question: "Comment l’humidité influence-t-elle les saveurs du cigare ?", answer: "Trop d’humidité abaisse la température de combustion et atténue les arômes ; trop peu d’humidité accélère la combustion et produit une fumée plus agressive. Un équilibre approprié favorise l’activation des composés volatils propre au blend." },
      { question: "Pourquoi un cigare brûle-t-il en tunnel ou nécessite-t-il plusieurs rallumages ?", answer: "Un excès d’humidité en est souvent la cause. L’énergie d’allumage sert alors à évaporer l’eau au lieu de maintenir la combustion." }
    ],
    learn: {
      label: "Formation professionnelle",
      heading: "Apprenez à le mettre en pratique",
      text: "Le Niveau I, Fondamentaux & Support Humidor, pose des bases rigoureuses en matière de connaissance, d’entretien et d’appréciation du cigare. Il marque le début du parcours ICSI.",
      cta: "Se renseigner sur le Niveau I"
    }
  }
};

const siteUrl = "https://www.cigarsommelierinstitute.com";

function BulletList({ items }) {
  return (
    <ul className="humidityList">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}

export default function IdealCigarHumidity() {
  const { locale } = useRouter();
  const lang = (locale || "en").toLowerCase() === "fr" ? "fr" : "en";
  const c = pageCopy[lang];
  const pageUrl = `${siteUrl}${lang === "fr" ? "/fr" : ""}/ideal-cigar-humidity`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: c.seoTitle,
    description: c.seoDescription,
    inLanguage: lang,
    about: { "@type": "Thing", name: lang === "fr" ? "Humidité du cigare" : "Cigar humidity" },
    publisher: { "@type": "Organization", name: "International Cigar Sommelier Institute", url: siteUrl }
  };
  const sectionLinks = [
    ["ideal-range", c.overview.heading],
    ["blend-specific", c.blend.heading],
    ["temperature", c.temperature.heading],
    ["flavor", c.flavor.heading],
    ["peak-flavor", c.timing.heading],
    ["cpfs", c.cpfs.heading],
    ["faq", c.faqTitle]
  ];

  return (
    <Layout>
      <Seo title={c.seoTitle} description={c.seoDescription} path="/ideal-cigar-humidity" />
      <Head>
        <script key="icsi-humidity-webpage-jsonld" type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      </Head>
      <main className={`humidityPage lang-${lang}`}>
        <section className="humidityHero">
          <div className="humidityContainer humidityHeroGrid">
            <div className="humidityHeroMeta">
              <span className="humidityEyebrow">{c.eyebrow}</span>
              <span className="humidityRule" aria-hidden="true" />
            </div>
            <div className="humidityHeroContent">
              <h1>{c.h1}</h1>
              <p>{c.intro}</p>
              <div className="humidityStatRow" aria-label="65 to 70 percent relative humidity">
                <span className="humidityStat">65–70<small>% RH</small></span>
                <span className="humidityStatCaption">{lang === "fr" ? "Plage couramment citée, non une consigne universelle" : "Commonly cited range, not a universal target"}</span>
              </div>
            </div>
          </div>
        </section>

        <div className="humidityContainer humidityEditorialGrid">
          <aside className="humidityToc" aria-label={c.navigationLabel}>
            <span className="humidityEyebrow">{c.navigationLabel}</span>
            <nav>
              {sectionLinks.map(([id, title]) => <a href={`#${id}`} key={id}>{title}</a>)}
            </nav>
          </aside>
          <div className="humidityArticle">
            <section id="ideal-range" className="humiditySection">
              <span className="humidityIndex">01</span>
              <h2>{c.overview.heading}</h2>
              <p>{c.overview.text}</p>
              <p>{c.overview.followup}</p>
              <BulletList items={c.overview.items} />
              <p>{c.overview.conclusion}</p>
            </section>
            <section id="blend-specific" className="humiditySection">
              <span className="humidityIndex">02</span>
              <h2>{c.blend.heading}</h2>
              <p>{c.blend.text}</p>
            </section>
            <section id="temperature" className="humiditySection">
              <span className="humidityIndex">03</span>
              <h2>{c.temperature.heading}</h2>
              <p>{c.temperature.text}</p>
            </section>
            <section id="flavor" className="humiditySection">
              <span className="humidityIndex">04</span>
              <h2>{c.flavor.heading}</h2>
              <p>{c.flavor.intro}</p>
              <div className="humidityCompareGrid">
                <article className="humidityCompareCard">
                  <h3>{c.flavor.tooWet}</h3>
                  <p>{c.flavor.tooWetText}</p>
                  <BulletList items={c.flavor.tooWetItems} />
                </article>
                <article className="humidityCompareCard">
                  <h3>{c.flavor.tooDry}</h3>
                  <p>{c.flavor.tooDryText}</p>
                  <BulletList items={c.flavor.tooDryItems} />
                </article>
              </div>
              <p>{c.flavor.conclusion}</p>
            </section>
            <section id="ammonia" className="humiditySection">
              <span className="humidityIndex">05</span>
              <h2>{c.ammonia.heading}</h2>
              <p>{c.ammonia.text}</p>
            </section>
            <section id="peak-flavor" className="humiditySection">
              <span className="humidityIndex">06</span>
              <h2>{c.timing.heading}</h2>
              <p>{c.timing.intro}</p>
              <BulletList items={c.timing.items} />
              <p>{c.timing.conclusion}</p>
            </section>
          </div>
        </div>

        <section id="cpfs" className="humidityCpfs">
          <div className="humidityContainer humidityWideGrid">
            <div><span className="humidityEyebrow gold">{c.cpfs.label}</span><h2>{c.cpfs.heading}</h2></div>
            <div className="humidityWideBody">
              <p>{c.cpfs.intro}</p>
              <BulletList items={c.cpfs.items} />
              <p>{c.cpfs.conclusion}</p>
              <Link href="/system" locale={lang} className="humidityButton light">{c.cpfs.cta}<span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </section>

        <section id="faq" className="humidityFaq">
          <div className="humidityContainer humidityWideGrid">
            <div><span className="humidityEyebrow crimson">FAQ</span><h2>{c.faqTitle}</h2></div>
            <div className="humidityFaqItems">
              {c.faq.map(({ question, answer }) => (
                <details key={question} className="humidityFaqItem">
                  <summary>{question}<span aria-hidden="true">+</span></summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="humidityLearn">
          <div className="humidityContainer humidityWideGrid">
            <div><span className="humidityEyebrow gold">{c.learn.label}</span><h2>{c.learn.heading}</h2></div>
            <div className="humidityWideBody">
              <p>{c.learn.text}</p>
              <Link href={{ pathname: "/contact", query: { course: "level-i" } }} locale={lang} className="humidityButton dark">{c.learn.cta}<span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </section>
      </main>
      <style jsx global>{`
        .humidityPage { --ivory:#faf4e8; --ink:#16161f; --crimson:#c0242f; --bordeaux:#601818; --gold:#c8a24a; --lightGold:#e4cb8e; background:var(--ivory); color:var(--ink); }
        .humidityContainer { width:min(1180px, calc(100% - 48px)); margin:0 auto; }
        .humidityEyebrow { display:block; font:700 .67rem/1.5 Inter,ui-sans-serif,system-ui,sans-serif; text-transform:uppercase; letter-spacing:.19em; }
        .humidityEyebrow.crimson { color:var(--crimson); } .humidityEyebrow.gold { color:var(--lightGold); }
        .humidityPage h1,.humidityPage h2,.humidityPage h3 { font-family:"Playfair Display",Georgia,serif; font-weight:400; letter-spacing:-.045em; }
        .humidityPage p,.humidityList { font:300 1rem/1.78 Inter,ui-sans-serif,system-ui,sans-serif; }
        .humidityHero { border-top:1px solid rgba(22,22,31,.1); padding:clamp(72px,8vw,122px) 0 clamp(72px,9vw,130px); }
        .humidityHeroGrid { display:grid; grid-template-columns:minmax(160px,.3fr) minmax(0,1fr); gap:clamp(50px,7vw,110px); }
        .humidityHeroMeta { padding-top:12px; } .humidityRule { display:block; width:54px; height:1px; margin-top:27px; background:var(--crimson); }
        .humidityHeroContent h1 { max-width:840px; font-size:clamp(3.6rem,6.6vw,7.4rem); line-height:.98; margin:0; }
        .humidityHeroContent>p { max-width:750px; margin:37px 0 0; font-size:clamp(1.04rem,1.4vw,1.2rem); color:rgba(22,22,31,.75); }
        .humidityStatRow { display:flex; align-items:center; gap:28px; border-top:1px solid rgba(22,22,31,.17); margin-top:46px; padding-top:27px; }
        .humidityStat { white-space:nowrap; font:400 clamp(2.9rem,5vw,5rem)/1 "Playfair Display",Georgia,serif; color:var(--bordeaux); }
        .humidityStat small { font:700 .7rem Inter,system-ui,sans-serif; margin-left:10px; }
        .humidityStatCaption { max-width:270px; font:500 .78rem/1.6 Inter,system-ui,sans-serif; color:rgba(22,22,31,.65); }
        .humidityEditorialGrid { display:grid; grid-template-columns:minmax(170px,.3fr) minmax(0,1fr); gap:clamp(50px,7vw,110px); padding:22px 0 104px; }
        .humidityToc { align-self:start; position:sticky; top:110px; padding-top:40px; }
        .humidityToc .humidityEyebrow { color:var(--crimson); }
        .humidityToc nav { display:grid; gap:15px; margin-top:27px; }
        .humidityToc a { text-decoration:none; color:rgba(22,22,31,.67); font:500 .76rem/1.5 Inter,system-ui,sans-serif; }
        .humidityToc a:hover { color:var(--crimson); }
        .humiditySection { border-top:1px solid rgba(22,22,31,.17); padding:51px 0 68px; scroll-margin-top:110px; }
        .humidityIndex { display:block; font:400 1.65rem "Playfair Display",Georgia,serif; color:var(--gold); margin-bottom:26px; }
        .humiditySection h2 { margin:0 0 29px; max-width:780px; font-size:clamp(2.2rem,3.55vw,3.65rem); line-height:1.06; }
        .humiditySection p { max-width:790px; color:rgba(22,22,31,.76); margin:0 0 23px; }
        .humiditySection p:last-child { margin-bottom:0; }
        .humidityList { display:grid; gap:12px; margin:20px 0 28px; padding:0; list-style:none; }
        .humidityList li { position:relative; padding-left:25px; }
        .humidityList li:before { content:""; position:absolute; top:.73em; left:0; width:7px; height:7px; background:var(--gold); }
        .humidityCompareGrid { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin:32px 0; }
        .humidityCompareCard { padding:28px; border:1px solid rgba(22,22,31,.15); }
        .humidityCompareCard:nth-child(2) { background:#f3eadb; }
        .humidityCompareCard h3 { font-size:clamp(1.6rem,2vw,2.2rem); margin:0 0 16px; line-height:1.1; }
        .humidityCompareCard p,.humidityCompareCard .humidityList { font-size:.86rem; line-height:1.67; }
        .humidityWideGrid { display:grid; grid-template-columns:minmax(0,1fr) minmax(340px,.82fr); gap:clamp(55px,9vw,140px); }
        .humidityWideGrid h2 { font-size:clamp(2.5rem,4.4vw,5rem); line-height:1.04; margin:26px 0 0; }
        .humidityWideBody>p { margin:0 0 28px; }
        .humidityCpfs { padding:clamp(80px,9vw,136px) 0; background:var(--ink); color:var(--ivory); scroll-margin-top:95px; }
        .humidityCpfs .humidityWideBody>p { color:rgba(250,244,232,.78); }
        .humidityCpfs .humidityList { color:rgba(250,244,232,.9); }
        .humidityButton { display:inline-flex; gap:24px; justify-content:space-between; align-items:center; min-height:62px; min-width:250px; margin-top:18px; padding:18px 22px; text-decoration:none; font:800 .69rem/1.4 Inter,system-ui,sans-serif; text-transform:uppercase; letter-spacing:.10em; transition:background .2s,color .2s; }
        .humidityButton span { font-size:1.4rem; font-weight:400; }
        .humidityButton.light { background:var(--ivory); color:var(--ink); }
        .humidityButton.light:hover { background:var(--lightGold); }
        .humidityButton.dark { background:var(--ivory); color:var(--bordeaux); }
        .humidityButton.dark:hover { background:var(--lightGold); }
        .humidityFaq { padding:clamp(80px,9vw,125px) 0; scroll-margin-top:95px; }
        .humidityFaqItems { border-top:1px solid rgba(22,22,31,.18); }
        .humidityFaqItem { border-bottom:1px solid rgba(22,22,31,.18); }
        .humidityFaqItem summary { list-style:none; cursor:pointer; display:flex; justify-content:space-between; gap:20px; padding:22px 0; font:600 1rem/1.55 Inter,system-ui,sans-serif; }
        .humidityFaqItem summary::-webkit-details-marker { display:none; }
        .humidityFaqItem summary span { color:var(--crimson); font-size:1.3rem; }
        .humidityFaqItem[open] summary span { transform:rotate(45deg); }
        .humidityFaqItem p { max-width:700px; margin:0 0 25px; color:rgba(22,22,31,.73); font-size:.94rem; }
        .humidityLearn { padding:clamp(80px,9vw,130px) 0; background:var(--bordeaux); color:var(--ivory); }
        .humidityLearn .humidityWideBody>p { color:rgba(250,244,232,.82); }
        @media(max-width:900px) { .humidityHeroGrid,.humidityEditorialGrid,.humidityWideGrid { grid-template-columns:1fr; gap:34px; } .humidityToc { position:static; padding:0; } .humidityToc nav { grid-template-columns:repeat(2,minmax(0,1fr)); } .humidityEditorialGrid { padding-top:15px; } }
        @media(max-width:620px) { .humidityContainer { width:min(100% - 32px,1180px); } .humidityHero { padding:54px 0 70px; } .humidityHeroContent h1 { font-size:clamp(2.85rem,12vw,4.6rem); } .humidityStatRow { align-items:flex-start; flex-direction:column; gap:10px; } .humidityToc nav { grid-template-columns:1fr; } .humidityCompareGrid { grid-template-columns:1fr; } .humiditySection { padding:42px 0 56px; } .humidityWideGrid { gap:30px; } .humidityButton { width:100%; min-width:0; } }
      `}</style>
    </Layout>
  );
}

