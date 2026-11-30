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
<p style={{margin: "0", fontSize: "18px", lineHeight: "1.6", color: "#4A4A4A"}}>This holiday season, celebrate the world of fine cigars with a gift of lasting distinction. Level I, Foundation & Humidor Support opens the door to the ICSI educational pathway, where scientific knowledge meets the art of cigar appreciation. Personalised in the name of your choice, the ICSI Gift Certificate is an elegant gesture for someone special or a refined indulgence for yourself.</p>
<div style={{display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "14px", padding: "18px 0", borderTop: "1px solid #E0D7C8", borderBottom: "1px solid #E0D7C8"}}>
<span className="serif" style={{fontSize: "44px", fontWeight: "600", color: "#601818"}}>149 CHF</span>
<span style={{fontSize: "16px", color: "#6B6B6B"}}>instead of <s>199 CHF</s></span>
<span style={{fontSize: "14px", color: "#4A4A4A", flexBasis: "100%"}}>Exclusively for Level I · Valid until 31 December 2026</span>
</div>
<div style={{display: "flex", flexWrap: "wrap", gap: "22px", alignItems: "center"}}>
<a href="#arrange" style={{background: "#601818", color: "#FFFFFF", textDecoration: "none", padding: "16px 26px", borderRadius: "4px", fontSize: "13px", letterSpacing: "0.14em", fontWeight: "600"}}>PERSONALISE YOUR GIFT →</a>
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
<p style={{margin: "0", fontSize: "16px", lineHeight: "1.7", color: "#4A4A4A"}}>An invitation to discover the finer nuances of the cigar world. Through a three-hour, instructor-led live session, Level I cultivates the knowledge, confidence and discernment that elevate cigar appreciation.</p>
<div style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginTop: "8px"}}>
<div style={{border: "1px solid #E6DFD3", borderRadius: "6px", padding: "22px", background: "#FBF8F3"}}>
<div className="serif" style={{fontSize: "19px", fontWeight: "600", marginBottom: "8px"}}>The elegance of evolution</div>
<div style={{fontSize: "14px", lineHeight: "1.6", color: "#4A4A4A"}}>Explore the subtle transformation of a cigar blend in the humidor and the principles that govern its evolution.</div>
</div>
<div style={{border: "1px solid #E6DFD3", borderRadius: "6px", padding: "22px", background: "#FBF8F3"}}>
<div className="serif" style={{fontSize: "19px", fontWeight: "600", marginBottom: "8px"}}>The precision of preservation</div>
<div style={{fontSize: "14px", lineHeight: "1.6", color: "#4A4A4A"}}>Understand how carefully tailored humidor conditions preserve the individual character and integrity of each blend.</div>
</div>
<div style={{border: "1px solid #E6DFD3", borderRadius: "6px", padding: "22px", background: "#FBF8F3"}}>
<div className="serif" style={{fontSize: "19px", fontWeight: "600", marginBottom: "8px"}}>The art of anticipation</div>
<div style={{fontSize: "14px", lineHeight: "1.6", color: "#4A4A4A"}}>Acquire the discernment to recognise the precise moment when a cigar is ready to be savoured.</div>
</div>
</div>
<p style={{margin: "6px 0 0", fontSize: "14px", color: "#4A4A4A"}}><strong style={{color: "#1A1A1A"}}>The beginning of a distinguished journey:</strong> acquire the vocabulary, practices and essential knowledge that underpin further study.</p>
</div>
</div>
</section>
<section style={{maxWidth: "1180px", margin: "0 auto", padding: "80px 32px", display: "flex", flexWrap: "wrap", gap: "48px", alignItems: "center"}}>
<div style={{flex: "0 1 220px", minWidth: "0", alignSelf: "flex-start"}}>
<div className="serif" style={{fontSize: "30px", color: "#B8935A"}}>02</div>
<div style={{fontSize: "11px", letterSpacing: "0.2em", color: "#A8322B", fontWeight: "600", marginTop: "8px"}}>THE CERTIFICATE</div>
</div>
<div style={{flex: "1 1 340px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px"}}>
<h2 className="serif" style={{margin: "0", fontSize: "36px", lineHeight: "1.15", fontWeight: "600"}}>An expression of the Institute’s signature elegance.</h2>
<p style={{margin: "0", fontSize: "16px", lineHeight: "1.7", color: "#4A4A4A"}}>Each gift takes the form of an exquisitely designed, personalised ICSI Gift Certificate, bearing the recipient’s name and the Institute’s official seal.</p>
<p style={{margin: "0", fontSize: "16px", lineHeight: "1.7", color: "#4A4A4A"}}>To enjoy their Gift Certificate, the recipient is invited to contact <a href="mailto:Admin@cigarsommelierinstitute.com">Admin@cigarsommelierinstitute.com</a> to arrange their live Level I session.</p>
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
<h2 className="serif" style={{margin: "0", fontSize: "36px", lineHeight: "1.15", fontWeight: "600"}}>From your initial enquiry to the first ICSI session, in three simple steps.</h2>
<div style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "28px"}}>
<div style={{borderTop: "2px solid #601818", paddingTop: "16px"}}>
<div style={{fontSize: "12px", letterSpacing: "0.18em", color: "#A8322B", fontWeight: "600"}}>STEP I</div>
<div className="serif" style={{fontSize: "20px", fontWeight: "600", margin: "8px 0"}}>Personalise your gift</div>
<div style={{fontSize: "14px", lineHeight: "1.65", color: "#4A4A4A"}}>Complete the ICSI contact form with your details, and add the name of your recipient in the 'MESSAGE' field. The Holiday Season Offer has been preselected for your convenience.</div>
</div>
<div style={{borderTop: "2px solid #601818", paddingTop: "16px"}}>
<div style={{fontSize: "12px", letterSpacing: "0.18em", color: "#A8322B", fontWeight: "600"}}>STEP II</div>
<div className="serif" style={{fontSize: "20px", fontWeight: "600", margin: "8px 0"}}>Receive your Gift Certificate</div>
<div style={{fontSize: "14px", lineHeight: "1.65", color: "#4A4A4A"}}>ICSI confirms your details and provides a secure payment link. Upon payment, your personalised ICSI Gift Certificate is issued, ready to be gifted.</div>
</div>
<div style={{borderTop: "2px solid #601818", paddingTop: "16px"}}>
<div style={{fontSize: "12px", letterSpacing: "0.18em", color: "#A8322B", fontWeight: "600"}}>STEP III</div>
<div className="serif" style={{fontSize: "20px", fontWeight: "600", margin: "8px 0"}}>Begin the ICSI journey</div>
<div style={{fontSize: "14px", lineHeight: "1.65", color: "#4A4A4A"}}>The recipient is invited to contact ICSI to activate their Gift Certificate and arrange their preferred Level I session.</div>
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
<h2 className="serif" style={{margin: "0", fontSize: "34px", lineHeight: "1.18", fontWeight: "600"}}>For those who appreciate the finer things in life, a thoughtful gesture to someone special or a celebration of one’s own passion for fine cigars.</h2>
<p style={{margin: "0", fontSize: "16px", lineHeight: "1.7", color: "#4A4A4A"}}>Conceived for cigar enthusiasts, aspiring professionals and those discovering the world of fine cigars, Level I opens the door to the four-level ICSI educational pathway , a journey from foundational knowledge to professional mastery.</p>
</div>
<div style={{flex: "1 1 300px", minWidth: "0", background: "#FFFFFF", border: "1px solid #E6DFD3", borderRadius: "6px", padding: "26px"}}>
<div style={{fontSize: "11px", letterSpacing: "0.2em", color: "#A8322B", fontWeight: "600", marginBottom: "12px"}}>OFFER CONDITIONS</div>
<ul style={{margin: "0", paddingLeft: "18px", fontSize: "14px", lineHeight: "1.9", color: "#333"}}>
<li>Level I only, at 149 CHF instead of 199 CHF</li>
<li>This seasonal privilege is available until 31 December 2026.</li>

<li>Reserved exclusively for Level I, the offer does not extend to Levels II, III or IV.</li>
</ul>
</div>
</div>
</section>
<section id="arrange" style={{background: "#601818", color: "#FFFFFF"}}>
<div style={{maxWidth: "1180px", margin: "0 auto", padding: "84px 32px", display: "flex", flexWrap: "wrap", gap: "56px"}}>
<div style={{flex: "1 1 340px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px"}}>
<div style={{fontSize: "12px", letterSpacing: "0.22em", color: "#E9C9A0", fontWeight: "600"}}>PERSONALISE YOUR GIFT</div>
<h2 className="serif" style={{margin: "0", fontSize: "40px", lineHeight: "1.12", fontWeight: "600", color: "#FFFFFF"}}>Offer the gift of knowledge and discovery with ICSI Level I.</h2>
<p style={{margin: "0", fontSize: "16px", lineHeight: "1.7", color: "#F1E4E4"}}>Share your details and the name of your chosen recipient. ICSI will be in touch personally to confirm your gift.</p>
<p style={{margin: "0", fontSize: "14px", color: "#E9C9A0"}}>A seasonal privilege of CHF 149 instead of CHF 199 · Available until 31 December 2026.</p>
</div>
<div style={{flex: "1 1 440px", minWidth: "0", background: "#FFFFFF", color: "#1A1A1A", borderRadius: "6px", padding: "34px", display: "flex", flexDirection: "column", justifyContent: "center", gap: "18px"}}><h3 style={{fontFamily: "'Playfair Display',Georgia,serif", fontSize: "30px", fontWeight: "500", margin: "0"}}>Request your personalised certificate</h3><p style={{fontSize: "15px", lineHeight: "1.7", margin: "0", color: "#514A47"}}>Complete the contact form with your details and chosen recipient’s name.</p><a href="/contact?inquiry=christmas-level-i" style={{display: "inline-block", background: "#601818", color: "#FFFFFF", textDecoration: "none", padding: "17px 22px", borderRadius: "4px", textAlign: "center", fontSize: "13px", letterSpacing: "0.1em", fontWeight: "600"}}>REQUEST MY GIFT CERTIFICATE  →</a></div>
</div>
</section>
      </main>
    </Layout>
  );
}
