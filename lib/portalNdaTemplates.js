// Versioned, user-supplied ICSI undertaking; line wraps and numbering normalized.
export const NDA_VERSION = "ICSI-CIP-2026-12-29-v1";
const NDA_EN = {
  title: "Confidentiality & Intellectual Property Undertaking",
  intro: [
    "Thank you for your interest in the International Cigar Sommelier Institute’s (ICSI®) classes, courses and digital applications. As part of your participation, you will receive access to proprietary educational materials, methodologies, examination content, and digital resources developed by ICSI through significant research, investment, and expertise. To protect the integrity of our certifications and intellectual property, we kindly ask that you agree to the following commitments:",
  ],
  lead: "I acknowledge and agree that:",
  terms: [
    "All course materials, manuals, presentations, examination content, digital resources, and methodologies provided by ICSI remain the exclusive intellectual property of ICSI.",
    "I will use such materials solely for my personal learning and certification purposes.",
    "I will not reproduce, distribute, publish, sell, share, or otherwise make available any ICSI training materials or examination content to third parties without prior written authorization from ICSI.",
    "I will not copy or disclose any proprietary ICSI methodologies, frameworks, or digital application outputs for the purpose of creating competing educational programs, certifications, software, or commercial services.",
    "Any access credentials provided for ICSI digital applications are personal and may not be shared with others.",
    "I understand that successful completion of an ICSI certification does not grant any right to teach, license, reproduce, or commercially exploit ICSI intellectual property without prior written authorization.",
  ],
  closing: "I acknowledge that these commitments are intended to protect the quality, integrity, and reputation of ICSI certifications and the interests of all candidates who invest in their professional development through the Institute.",
  declarationTitle: "Candidate Declaration",
  declaration: "I have read and understood this Confidentiality & Intellectual Property Undertaking and agree to comply with its terms.",
};
const NDA_FR = {
  title: "Engagement de confidentialité et de respect de la propriété intellectuelle",
  intro: [
    "Nous vous remercions de l’intérêt que vous portez aux formations, aux cours et aux applications numériques de l’International Cigar Sommelier Institute (ICSI®).",
    "Dans le cadre de votre participation, vous aurez accès à des supports pédagogiques exclusifs, à des méthodologies, à des contenus d’examen ainsi qu’à des ressources numériques développés par l’ICSI grâce à d’importants travaux de recherche, à des investissements substantiels et à une expertise approfondie.",
    "Afin de préserver l’intégrité de nos certifications et de protéger notre propriété intellectuelle, nous vous prions de bien vouloir souscrire aux engagements suivants :",
  ],
  lead: "Je reconnais et accepte que :",
  terms: [
    "L’ensemble des supports de formation, manuels, présentations, contenus d’examen, ressources numériques et méthodologies mis à disposition par l’ICSI demeure la propriété intellectuelle exclusive de l’ICSI.",
    "Je m’engage à utiliser ces ressources exclusivement à des fins d’apprentissage personnel et d’obtention de ma certification.",
    "Je m’engage à ne pas reproduire, distribuer, publier, vendre, partager ou mettre de quelque manière que ce soit à la disposition de tiers les supports de formation ou les contenus d’examen de l’ICSI, sans l’autorisation écrite préalable de l’Institut.",
    "Je m’engage à ne pas copier ni divulguer les méthodologies exclusives, les cadres méthodologiques ou les résultats générés par les applications numériques de l’ICSI dans le but de créer des programmes de formation, des certifications, des logiciels ou des services commerciaux concurrents.",
    "Les identifiants d’accès fournis pour les applications numériques de l’ICSI sont strictement personnels et ne peuvent être communiqués à des tiers.",
    "Je comprends que l’obtention d’une certification de l’ICSI ne me confère aucun droit d’enseigner, de concéder sous licence, de reproduire ou d’exploiter commercialement la propriété intellectuelle de l’ICSI sans son autorisation écrite préalable.",
  ],
  closing: "Je reconnais que ces engagements visent à préserver la qualité, l’intégrité et la réputation des certifications de l’ICSI, ainsi que les intérêts de l’ensemble des candidats qui investissent dans leur développement professionnel auprès de l’Institut.",
  declarationTitle: "Déclaration du candidat",
  declaration: "Je déclare avoir lu et compris le présent Engagement de confidentialité et de respect de la propriété intellectuelle et m’engage à en respecter l’intégralité des dispositions.",
};
// Store the exact personalised document with each issued NDA; later changes to
// this source cannot change what a candidate was shown or agreed to.
export function buildNda(candidate, language) {
  const template = language === "fr" ? NDA_FR : NDA_EN;
  return {
    version: NDA_VERSION, language, candidateId: candidate.candidateId,
    candidateName: candidate.name, candidateEmail: candidate.email,
    greeting: language === "fr" ? "Cher candidat, Chère candidate," : "Dear Candidate,",
    ...JSON.parse(JSON.stringify(template)),
  };
}
export function ndaText(doc) {
  const fr = doc.language === "fr";
  return [doc.title, (fr ? "Nom complet : " : "Full name: ") + doc.candidateName,
    (fr ? "Identifiant candidat : " : "Candidate ID: ") + doc.candidateId,
    (fr ? "Courriel : " : "Email: ") + doc.candidateEmail,
    "Version: " + doc.version, doc.greeting, ...doc.intro, doc.lead,
    ...doc.terms.map((term, i) => (i + 1) + ". " + term),
    doc.closing, doc.declarationTitle, doc.declaration].join("\n\n");
}
