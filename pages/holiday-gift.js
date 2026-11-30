import Layout from "../components/Layout";
import Seo from "../components/Seo";

// Required assets in public/img/: the holiday PNG and the certificate PDF.
// The live enquiry flow uses the existing /contact page.
export default function HolidayGiftPage() {
  return (
    <Layout>
      <Seo
        title="ICSI Holiday Gift Certificate | Level I at 149 CHF"
        path="/holiday-gift"
      />
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Playfair+Display:ital,wght@0,500;0,600;1,500&display=swap');
        .icsi-gift-page { font-family: Inter, Arial, sans-serif; background:#F7F3EC; color:#1A1A1A; }
        .icsi-gift-page * { box-sizing: border-box; }
        .icsi-gift-page .serif { font-family: "Playfair Display", Georgia, serif; }
        .icsi-gift-page a { color: #601818; }
        .icsi-gift-page a:hover { opacity: .88; }
        .icsi-gift-page a[href="/contact?inquiry=christmas-level-i"] { color: #FFFFFF; }
        .icsi-gift-page img { max-width: 100%; height: auto; }
        @media(max-width:700px) {
          .icsi-gift-page section { padding-left: 20px !important; padding-right:20px !important; }
          .icsi-gift-page h1 { font-size: clamp(2.6rem, 11vw, 4rem) !important; }
          .icsi-gift-page h2 { font-size: clamp(2rem, 8vw, 3rem) !important; }
        }
      `}</style>
      <main className="icsi-gift-page">
<section style={{maxWidth: "1180px", margin: "0 auto", padding: "72px 32px 80px", display: "flex", flexWrap: "wrap", gap: "56px", alignItems: "center"}}>
<div style={{flex: "1 1 480px", minWidth: "0", display: "flex", flexDirection: "column", gap: "22px"}}>
<div style={{fontSize: "12px", letterSpacing: "0.22em", color: "#A8322B", fontWeight: "600"}}>THE ICSI GIFT · LEVEL I</div>
<h1 className="serif" style={{margin: "0", fontSize: "54px", lineHeight: "1.08", fontWeight: "600", color: "#1A1A1A"}}>A gift for the season. <em style={{fontWeight: "500"}}>Knowledge for a lifetime.</em></h1>
<p style={{margin: "0", fontSize: "18px", lineHeight: "1.6", color: "#4A4A4A"}}>Give the first step of the ICSI educational pathway: Level I – Foundation & Humidor Support, presented with a personalised ICSI Gift Certificate.</p>
<div style={{display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "14px", padding: "18px 0", borderTop: "1px solid #E0D7C8", borderBottom: "1px solid #E0D7C8"}}>
<span className="serif" style={{fontSize: "44px", fontWeight: "600", color: "#601818"}}>149 CHF</span>
<span style={{fontSize: "16px", color: "#6B6B6B"}}>instead of <s>199 CHF</s></span>
<span style={{fontSize: "14px", color: "#4A4A4A", flexBasis: "100%"}}>Exclusively for Level I · Valid until 31 December 2026</span>
</div>
<div style={{display: "flex", flexWrap: "wrap", gap: "22px", alignItems: "center"}}>
<a href="#arrange" style={{background: "#601818", color: "#FFFFFF", textDecoration: "none", padding: "16px 26px", borderRadius: "4px", fontSize: "13px", letterSpacing: "0.14em", fontWeight: "600"}}>ARRANGE THE GIFT →</a>
<a href="/courses" style={{color: "#1A1A1A", textDecoration: "none", fontSize: "12px", letterSpacing: "0.16em", fontWeight: "600", borderBottom: "1px solid #601818", paddingBottom: "4px"}}>DISCOVER LEVEL I →</a>
</div>
</div>
<div style={{flex: "1 1 420px", minWidth: "0", maxWidth: "560px"}}>
<img src="/img/ICSI%20Gift%20Tue%2024%20Nov%20pix-01.png" alt="The ICSI Level I Gift Certificate presented by a gloved hand beside a Christmas tree and fireplace" style={{width: "100%", height: "auto", display: "block", borderRadius: "6px", boxShadow: "0 18px 40px rgba(40,10,10,0.18)"}} />
</div>
</section>
<section style={{background: "#FFFFFF", borderTop: "1px solid #E6DFD3", borderBottom: "1px solid #E6DFD3"}}>
<div style={{maxWidth: "1180px", margin: "0 auto", padding: "80px 32px", display: "flex", flexWrap: "wrap", gap: "48px"}}>
<div style={{flex: "0 1 220px", minWidth: "0"}}>
<div className="serif" style={{fontSize: "30px", color: "#B8935A"}}>01</div>
<div style={{fontSize: "11px", letterSpacing: "0.2em", color: "#A8322B", fontWeight: "600", marginTop: "8px"}}>THE GIFT</div>
</div>
<div style={{flex: "999 1 560px", minWidth: "0", display: "flex", flexDirection: "column", gap: "18px"}}>
<h2 className="serif" style={{margin: "0", fontSize: "36px", lineHeight: "1.15", fontWeight: "600"}}>Level I – Foundation & Humidor Support</h2>
<p style={{margin: "0", fontSize: "16px", lineHeight: "1.7", color: "#4A4A4A"}}>Level I introduces the core principles needed to understand cigars with greater confidence and consistency, in an instructor-led live session of three hours.</p>
<div style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginTop: "8px"}}>
<div style={{border: "1px solid #E6DFD3", borderRadius: "6px", padding: "22px", background: "#FBF8F3"}}>
<div className="serif" style={{fontSize: "19px", fontWeight: "600", marginBottom: "8px"}}>How a blend evolves</div>
<div style={{fontSize: "14px", lineHeight: "1.6", color: "#4A4A4A"}}>What happens to a cigar blend within the humidor, and why.</div>
</div>
<div style={{border: "1px solid #E6DFD3", borderRadius: "6px", padding: "22px", background: "#FBF8F3"}}>
<div className="serif" style={{fontSize: "19px", fontWeight: "600", marginBottom: "8px"}}>The right conditions</div>
<div style={{fontSize: "14px", lineHeight: "1.6", color: "#4A4A4A"}}>How to establish the ideal humidor conditions for each blend.</div>
</div>
<div style={{border: "1px solid #E6DFD3", borderRadius: "6px", padding: "22px", background: "#FBF8F3"}}>
<div className="serif" style={{fontSize: "19px", fontWeight: "600", marginBottom: "8px"}}>The moment it is ready</div>
<div style={{fontSize: "14px", lineHeight: "1.6", color: "#4A4A4A"}}>How to recognise when a cigar is ready to be enjoyed.</div>
</div>
</div>
<p style={{margin: "6px 0 0", fontSize: "14px", color: "#4A4A4A"}}><strong style={{color: "#1A1A1A"}}>Progression outcome:</strong> establish the language, habits and core knowledge required for further study.</p>
</div>
</div>
</section>
<section style={{maxWidth: "1180px", margin: "0 auto", padding: "80px 32px", display: "flex", flexWrap: "wrap", gap: "48px", alignItems: "center"}}>
<div style={{flex: "0 1 220px", minWidth: "0", alignSelf: "flex-start"}}>
<div className="serif" style={{fontSize: "30px", color: "#B8935A"}}>02</div>
<div style={{fontSize: "11px", letterSpacing: "0.2em", color: "#A8322B", fontWeight: "600", marginTop: "8px"}}>THE CERTIFICATE</div>
</div>
<div style={{flex: "1 1 340px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px"}}>
<h2 className="serif" style={{margin: "0", fontSize: "36px", lineHeight: "1.15", fontWeight: "600"}}>Presented in the institute's own design.</h2>
<p style={{margin: "0", fontSize: "16px", lineHeight: "1.7", color: "#4A4A4A"}}>Each gift is issued as a personalised ICSI Gift Certificate, bearing the recipient's name and the institute's seal.</p>
<p style={{margin: "0", fontSize: "16px", lineHeight: "1.7", color: "#4A4A4A"}}>To activate it, the recipient writes to <a href="mailto:Admin@cigarsommelierinstitute.com">Admin@cigarsommelierinstitute.com</a> and books a place.</p>
</div>
<div style={{flex: "1 1 420px", minWidth: "0", maxWidth: "520px"}}>
<object data="/img/ICSI%20certificate%20Level%201.pdf#toolbar=0&navpanes=0" type="application/pdf" aria-label="Preview of the ICSI Level I Gift Certificate" style={{width: "100%", height: "390px", display: "block", border: "1px solid #E6DFD3", borderRadius: "4px", background: "#FFFFFF"}}>
  <p>View the <a href="/img/ICSI%20certificate%20Level%201.pdf" target="_blank" rel="noopener noreferrer">ICSI Level I Gift Certificate (PDF)</a>.</p>
</object>
<a href="/img/ICSI%20certificate%20Level%201.pdf" target="_blank" rel="noopener noreferrer" style={{display: "inline-block", marginTop: "12px", fontSize: "13px", fontWeight: "600"}}>VIEW CERTIFICATE (PDF) →</a>
</div>
</section>
<section style={{background: "#FFFFFF", borderTop: "1px solid #E6DFD3", borderBottom: "1px solid #E6DFD3"}}>
<div style={{maxWidth: "1180px", margin: "0 auto", padding: "80px 32px", display: "flex", flexWrap: "wrap", gap: "48px"}}>
<div style={{flex: "0 1 220px", minWidth: "0"}}>
<div className="serif" style={{fontSize: "30px", color: "#B8935A"}}>03</div>
<div style={{fontSize: "11px", letterSpacing: "0.2em", color: "#A8322B", fontWeight: "600", marginTop: "8px"}}>HOW IT WORKS</div>
</div>
<div style={{flex: "999 1 560px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px"}}>
<h2 className="serif" style={{margin: "0", fontSize: "36px", lineHeight: "1.15", fontWeight: "600"}}>From enquiry to first session, in three steps.</h2>
<div style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "28px"}}>
<div style={{borderTop: "2px solid #601818", paddingTop: "16px"}}>
<div style={{fontSize: "12px", letterSpacing: "0.18em", color: "#A8322B", fontWeight: "600"}}>STEP I</div>
<div className="serif" style={{fontSize: "20px", fontWeight: "600", margin: "8px 0"}}>Send your enquiry</div>
<div style={{fontSize: "14px", lineHeight: "1.65", color: "#4A4A4A"}}>Complete the ICSI contact form with your details and the recipient's name. The Holiday Season Offer is already selected.</div>
</div>
<div style={{borderTop: "2px solid #601818", paddingTop: "16px"}}>
<div style={{fontSize: "12px", letterSpacing: "0.18em", color: "#A8322B", fontWeight: "600"}}>STEP II</div>
<div className="serif" style={{fontSize: "20px", fontWeight: "600", margin: "8px 0"}}>Receive the certificate</div>
<div style={{fontSize: "14px", lineHeight: "1.65", color: "#4A4A4A"}}>ICSI confirms the details, sends the payment link and issues the personalised certificate following payment.</div>
</div>
<div style={{borderTop: "2px solid #601818", paddingTop: "16px"}}>
<div style={{fontSize: "12px", letterSpacing: "0.18em", color: "#A8322B", fontWeight: "600"}}>STEP III</div>
<div className="serif" style={{fontSize: "20px", fontWeight: "600", margin: "8px 0"}}>The recipient books a place</div>
<div style={{fontSize: "14px", lineHeight: "1.65", color: "#4A4A4A"}}>With the certificate in hand, the recipient contacts ICSI to activate it and choose a session.</div>
</div>
</div>
</div>
</div>
</section>
<section style={{maxWidth: "1180px", margin: "0 auto", padding: "80px 32px", display: "flex", flexWrap: "wrap", gap: "48px"}}>
<div style={{flex: "0 1 220px", minWidth: "0"}}>
<div className="serif" style={{fontSize: "30px", color: "#B8935A"}}>04</div>
<div style={{fontSize: "11px", letterSpacing: "0.2em", color: "#A8322B", fontWeight: "600", marginTop: "8px"}}>FOR WHOM</div>
</div>
<div style={{flex: "999 1 560px", minWidth: "0", display: "flex", flexWrap: "wrap", gap: "40px"}}>
<div style={{flex: "1 1 320px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px"}}>
<h2 className="serif" style={{margin: "0", fontSize: "34px", lineHeight: "1.18", fontWeight: "600"}}>For the discerning collector in your life, or as a gift to yourself.</h2>
<p style={{margin: "0", fontSize: "16px", lineHeight: "1.7", color: "#4A4A4A"}}>Level I is designed for cigar enthusiasts, aspiring professionals and new entrants. It opens the ICSI pathway of four levels, from foundation to professional mastery.</p>
</div>
<div style={{flex: "1 1 300px", minWidth: "0", background: "#FFFFFF", border: "1px solid #E6DFD3", borderRadius: "6px", padding: "26px"}}>
<div style={{fontSize: "11px", letterSpacing: "0.2em", color: "#A8322B", fontWeight: "600", marginBottom: "12px"}}>OFFER CONDITIONS</div>
<ul style={{margin: "0", paddingLeft: "18px", fontSize: "14px", lineHeight: "1.9", color: "#333"}}>
<li>Level I only, at 149 CHF instead of 199 CHF</li>
<li>For gifts arranged until 31 December 2026</li>

<li>Levels II, III and IV are not part of this offer</li>
</ul>
</div>
</div>
</section>
<section id="arrange" style={{background: "#601818", color: "#FFFFFF"}}>
<div style={{maxWidth: "1180px", margin: "0 auto", padding: "84px 32px", display: "flex", flexWrap: "wrap", gap: "56px"}}>
<div style={{flex: "1 1 340px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px"}}>
<div style={{fontSize: "12px", letterSpacing: "0.22em", color: "#E9C9A0", fontWeight: "600"}}>ARRANGE THE GIFT</div>
<h2 className="serif" style={{margin: "0", fontSize: "40px", lineHeight: "1.12", fontWeight: "600", color: "#FFFFFF"}}>Give the gift of Level I.</h2>
<p style={{margin: "0", fontSize: "16px", lineHeight: "1.7", color: "#F1E4E4"}}>Share your details and the recipient's name. ICSI will reply personally to confirm the gift.</p>
<p style={{margin: "0", fontSize: "14px", color: "#E9C9A0"}}>149 CHF instead of 199 CHF · Valid until 31 December 2026</p>
</div>
<div style={{flex: "1 1 440px", minWidth: "0", background: "#FFFFFF", color: "#1A1A1A", borderRadius: "6px", padding: "34px", display: "flex", flexDirection: "column", justifyContent: "center", gap: "18px"}}><h3 style={{fontFamily: "'Playfair Display',Georgia,serif", fontSize: "30px", fontWeight: "500", margin: "0"}}>Request your personalised certificate</h3><p style={{fontSize: "15px", lineHeight: "1.7", margin: "0", color: "#514A47"}}>Use our contact form to provide your details and the name to appear on the certificate. Select “Holiday Season Offer - ICSI Level I (149 CHF)” as your enquiry type.</p><a href="/contact?inquiry=christmas-level-i" style={{display: "inline-block", background: "#601818", color: "#FFFFFF", textDecoration: "none", padding: "17px 22px", borderRadius: "4px", textAlign: "center", fontSize: "13px", letterSpacing: "0.1em", fontWeight: "600"}}>REQUEST MY GIFT CERTIFICATE  →</a></div>
</div>
</section>
      </main>
    </Layout>
  );
}
