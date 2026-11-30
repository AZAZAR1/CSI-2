import Layout from "../components/Layout";
import Seo from "../components/Seo";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";

// ICSI Event Gallery — EN/FR in the same page file.
// Important publication gate: do not deploy this gallery publicly until
// at least TWO event blocks contain six to ten approved, high-resolution photographs.
// No event images or links have been supplied; the data below are intentionally empty.
const SITE_URL = "https://www.cigarsommelierinstitute.com";

// Only publish an event if all images are cleared for website use AND the recap
// or other required preceding publication has occurred. Every recognizable
// individual must have consented, and every image must satisfy the brief's rules.
const events = [
  {
    id: "malt-gallery-2026",
    title: "The Malt Gallery",
    city: "Beirut",
    country: "Lebanon",
    dates: "2 November 2026",
    role: {
      en: "A Cigar Peak-Flavor System® demonstration session led by ICSI Founder Anthony Azar, hosted by The Malt Gallery.",
      fr: "Une démonstration du Cigar Peak-Flavor System® animée par Anthony Azar, fondateur de l'ICSI, et accueillie par The Malt Gallery.",
    },
    approvedForWebsite: false, // Requires The Malt Gallery's explicit website clearance.
    recapPublished: false,
    images: [
      // { src: "/img/gallery/malt-01.jpg", alt: { en: "Factual description", fr: "Description factuelle" }, cleared: true, longSidePx: 1800 },
      // Provide 8 genuinely approved images in the marketing team's selected order.
    ],
  },
  {
    id: "cigar-culture-summit-africa-2026",
    title: "Cigar Culture Summit Africa 2026",
    city: "Johannesburg",
    country: "South Africa",
    dates: "23–25 October 2026",
    role: {
      en: "ICSI participation at Cigar Culture Summit Africa, including a session on cigar care and conditioning.",
      fr: "Participation de l'ICSI au Cigar Culture Summit Africa, avec une session consacrée à l'entretien et au conditionnement des cigares.",
    },
    approvedForWebsite: false,
    recapPublished: false,
    venueConfirmed: false, // Do not publish venue information until discrepancy is resolved.
    images: [],
  },
  {
    id: "intertabac-dortmund-2026",
    title: "InterTabac 2026",
    city: "Dortmund",
    country: "Germany",
    dates: "15–17 September 2026",
    role: {
      en: "ICSI at InterTabac Dortmund.",
      fr: "Présence de l'ICSI à InterTabac Dortmund.",
    },
    approvedForWebsite: false,
    recapPublished: false,
    images: [],
  },
];

// Use approved live ARTICLE URLs only, no magazine page scans.
// TJI remains embargoed until at least 18 December 2026 and a live link exists.
const press = [
  { id: "tobacco-asia", title: "Tobacco Asia", url: "", approved: false },
  { id: "blue-smoke-spirit", title: "Blue Smoke Spirit", url: "", approved: false },
  { id: "tji", title: "Tobacco Journal International", url: "", approved: false, earliestDate: "2026-12-18" },
];

const copy = {
  en: {
    seoTitle: "ICSI Event Gallery | The Institute at Work",
    seoDescription: "Explore documented ICSI events, sessions and industry participation, with photographs and selected coverage from the institute's activities.",
    kicker: "ICSI · Events & presence",
    h1: "The institute at work",
    heroDates: "September–November 2026",
    eventsKicker: "Selected engagements",
    eventsTitle: "Events",
    pressKicker: "Published coverage",
    pressTitle: "In the press",
    closingKicker: "Professional education",
    closingTitle: "Explore the ICSI pathway.",
    closingCta: "Discover the courses",
    emptyPreview: "Event photographs will appear when the required website-use permissions and image clearances are confirmed.",
  },
  fr: {
    seoTitle: "Galerie des événements ICSI | L'institut sur le terrain",
    seoDescription: "Découvrez les événements, les démonstrations et la présence de l'ICSI dans la profession, à travers photographies et articles sélectionnés.",
    kicker: "ICSI · Événements & présence",
    h1: "L'institut sur le terrain",
    heroDates: "Septembre–novembre 2026",
    eventsKicker: "Rencontres sélectionnées",
    eventsTitle: "Événements",
    pressKicker: "Articles publiés",
    pressTitle: "Dans la presse",
    closingKicker: "Formation professionnelle",
    closingTitle: "Découvrez le parcours ICSI.",
    closingCta: "Découvrir les formations",
    emptyPreview: "Les photographies des événements apparaîtront après confirmation des autorisations de publication sur le site.",
  },
};

function approvedEvent(event, lang) {
  return event.approvedForWebsite === true && event.recapPublished === true &&
    event.images.length >= 6 && event.images.length <= 10 &&
    event.images.every((img) => img.cleared && img.src?.startsWith("/img/") &&
      Number(img.longSidePx) >= 1600 && img.alt?.[lang]);
}

export default function Gallery() {
  const { locale } = useRouter();
  const lang = (locale || "en").toLowerCase() === "fr" ? "fr" : "en";
  const c = copy[lang];
  const today = new Date().toISOString().slice(0, 10);
  const publishedEvents = events.filter((event) => approvedEvent(event, lang));
  const publishedPress = press.filter((item) => item.approved && /^https:\/\//.test(item.url) && (!item.earliestDate || today >= item.earliestDate));
  const pageUrl = `${SITE_URL}${lang === "fr" ? "/fr" : ""}/gallery`;
  const schema = {
    "@context": "https://schema.org", "@type": "CollectionPage", "@id": `${pageUrl}#webpage`,
    url: pageUrl, name: c.seoTitle, description: c.seoDescription, inLanguage: lang,
    publisher: { "@type": "Organization", name: "International Cigar Sommelier Institute", url: SITE_URL },
  };

  return (
    <Layout>
      <Seo title={c.seoTitle} description={c.seoDescription} path="/gallery" />
      <Head><script key="icsi-gallery-jsonld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} /></Head>
      <main className={`icsiGallery lang-${lang}`}>
        <section className="galleryHero"><div className="galleryWrap galleryHeroGrid"><span className="galleryEyebrow">{c.kicker}</span><div><h1>{c.h1}</h1><p>{c.heroDates}</p></div></div></section>
        <section className="galleryEvents"><div className="galleryWrap"><div className="gallerySectionHeading"><span className="galleryEyebrow crimson">{c.eventsKicker}</span><h2>{c.eventsTitle}</h2></div>
          {publishedEvents.length ? publishedEvents.map((event, index) => (
            <article className="galleryEvent" key={event.id}>
              <div className="galleryEventHeader"><div><span className="galleryNumber">{String(index + 1).padStart(2,"0")}</span><h3>{event.title}</h3></div><div className="galleryEventMeta"><span>{event.city}, {event.country} · {event.dates}</span><p>{event.role[lang]}</p></div></div>
              <div className="galleryPhotoGrid">{event.images.map((photo, i) => <figure key={`${event.id}-${i}`}><img src={photo.src} alt={photo.alt[lang]} loading="lazy" /><figcaption>{event.city}, {event.country} · {event.dates}</figcaption></figure>)}</div>
            </article>
          )) : process.env.NODE_ENV !== "production" ? <p className="galleryPreviewNotice">{c.emptyPreview}</p> : null}
        </div></section>
        {publishedPress.length > 0 && <section className="galleryPress"><div className="galleryWrap gallerySplit"><div><span className="galleryEyebrow crimson">{c.pressKicker}</span><h2>{c.pressTitle}</h2></div><div className="galleryPressLinks">{publishedPress.map((item) => <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer">{item.title}<span aria-hidden="true">↗</span></a>)}</div></div></section>}
        <section className="galleryClosing"><div className="galleryWrap gallerySplit"><div><span className="galleryEyebrow gold">{c.closingKicker}</span><h2>{c.closingTitle}</h2></div><div><Link href="/courses" locale={lang} className="galleryCta">{c.closingCta}<span aria-hidden="true">→</span></Link></div></div></section>
      </main>
      <style jsx global>{`
        .icsiGallery{--ivory:#faf4e8;--ink:#16161f;--crimson:#c0242f;--bordeaux:#601818;--gold:#c8a24a;--lightgold:#e4cb8e;background:var(--ivory);color:var(--ink)}.icsiGallery *{box-sizing:border-box}.galleryWrap{width:min(1180px,calc(100% - 48px));margin:0 auto}.galleryEyebrow{display:block;font:700 .68rem/1.5 Inter,system-ui,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:var(--ink)}.galleryEyebrow.crimson{color:var(--crimson)}.galleryEyebrow.gold{color:var(--lightgold)}.icsiGallery h1,.icsiGallery h2,.icsiGallery h3{font-family:"Playfair Display",Georgia,serif;letter-spacing:-.05em;font-weight:400}
        .galleryHero{padding:clamp(70px,9vw,130px) 0;background:var(--ivory);border-top:1px solid rgba(22,22,31,.13)}.galleryHeroGrid{display:grid;grid-template-columns:minmax(170px,.3fr) minmax(0,1fr);gap:clamp(40px,7vw,110px)}.galleryHeroGrid>.galleryEyebrow{padding-top:11px}.galleryHero h1{font-size:clamp(3.5rem,7.1vw,7.3rem);line-height:.97;max-width:14ch;margin:0}.galleryHero p{margin:35px 0 0;font:500 .8rem/1.5 Inter,system-ui,sans-serif;letter-spacing:.11em;text-transform:uppercase;color:var(--bordeaux)}.galleryEvents{padding:clamp(60px,8vw,110px) 0 120px}.gallerySectionHeading{display:flex;justify-content:space-between;gap:36px;align-items:end;padding-bottom:32px}.gallerySectionHeading h2{font-size:clamp(2.6rem,5vw,5rem);margin:0;line-height:1}.galleryEvent{border-top:1px solid rgba(22,22,31,.22);padding:45px 0 95px}.galleryEventHeader{display:grid;grid-template-columns:1fr 1fr;gap:50px;align-items:start;margin-bottom:45px}.galleryEventHeader h3{font-size:clamp(2.3rem,4vw,4.1rem);margin:14px 0 0;line-height:1.05}.galleryNumber{font:400 1.6rem "Playfair Display",Georgia,serif;color:var(--gold)}.galleryEventMeta span{display:block;font:700 .72rem/1.5 Inter,system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--bordeaux)}.galleryEventMeta p{max-width:520px;margin:20px 0 0;font:300 1rem/1.72 Inter,system-ui,sans-serif}.galleryPhotoGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}.galleryPhotoGrid figure{margin:0;min-width:0}.galleryPhotoGrid img{display:block;width:100%;aspect-ratio:3/2;object-fit:cover;background:#ede5da}.galleryPhotoGrid figcaption{font:500 .73rem/1.4 Inter,system-ui,sans-serif;margin-top:10px;color:rgba(22,22,31,.66)}.galleryPreviewNotice{font:300 1rem/1.65 Inter,system-ui,sans-serif;color:rgba(22,22,31,.6);border-top:1px solid rgba(22,22,31,.2);padding:25px 0}
        .gallerySplit{display:grid;grid-template-columns:1fr 1fr;gap:clamp(40px,8vw,120px)}.galleryPress{border-top:1px solid rgba(22,22,31,.14);padding:90px 0 110px}.galleryPress h2,.galleryClosing h2{font-size:clamp(2.6rem,4.6vw,4.8rem);line-height:1.03;margin:20px 0 0}.galleryPressLinks{display:grid;align-content:start}.galleryPressLinks a{display:flex;justify-content:space-between;gap:25px;padding:24px 0;border-bottom:1px solid rgba(22,22,31,.2);font:600 1rem/1.45 Inter,system-ui,sans-serif;color:var(--ink);text-decoration:none}.galleryPressLinks a:hover{color:var(--crimson)}.galleryClosing{background:var(--bordeaux);color:var(--ivory);padding:clamp(85px,9vw,130px) 0}.galleryClosing .gallerySplit{align-items:end}.galleryCta{display:inline-flex;align-items:center;justify-content:space-between;gap:35px;min-height:63px;min-width:255px;padding:18px 23px;background:var(--ivory);color:var(--bordeaux);font:800 .7rem/1.45 Inter,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;text-decoration:none}.galleryCta:hover{background:var(--lightgold)}.galleryCta span{font-size:1.3rem}
        @media(max-width:800px){.galleryHeroGrid,.gallerySplit,.galleryEventHeader{grid-template-columns:1fr;gap:28px}.galleryPhotoGrid{grid-template-columns:1fr}.gallerySectionHeading{align-items:start;flex-direction:column}.galleryEvent{padding-bottom:65px}}@media(max-width:600px){.galleryWrap{width:calc(100% - 32px)}.galleryHero{padding:58px 0 75px}.galleryHero h1{font-size:clamp(3rem,12vw,5rem)}.galleryCta{width:100%;min-width:0}}
      `}</style>
    </Layout>
  );
}
