// Replace pages/admin/candidates.js with this file.
// ICSI Candidate Administration v3.4.4 — payment, NDA, and automatic initial-module onboarding.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Layout from "../../components/Layout";
import Seo from "../../components/Seo";

const SESSION_KEY = "ICSI_ADMIN_KEY";
const DEFAULT_EXPIRY = "2028-12-31T00:00:00.000Z";
const DAY = 86400000;
const DEFAULT_MODULES = [
  { slug: "module-0", title: "Module 0 - Scientific Foundations" },
  { slug: "module-1", title: "Module 1 - Combustion Science" },
  { slug: "module-2", title: "Module 2 - Water Activity & Relative Humidity" },
  { slug: "module-3", title: "Module 3 - Peak-Flavour Framework" },
  { slug: "module-4", title: "Module 4 - RH Families" },
  { slug: "module-5", title: "Module 5 - Cap-Foot Diagnostics" },
  { slug: "module-6", title: "Module 6 - Storage vs Smoking RH" },
  { slug: "module-7", title: "Module 7 - Customer Advisory & Professional Service" },
  { slug: "module-8", title: "Module 8 - Scientific Pairing Framework" },
  { slug: "module-9", title: "Module 9 - Settling Science, Thermodynamics & Peak-Flavour Methodology" },
];
// French display-title suggestions for the existing CCS template.
// These labels are translations, not an independent catalogue of published PDFs.
const CCS_FRENCH_TITLES = [
  "Module 0 - Fondements scientifiques",
  "Module 1 - Science de la combustion",
  "Module 2 - Activité de l’eau et humidité relative",
  "Module 3 - Cadre de la saveur optimale (Peak-Flavour)",
  "Module 4 - Familles d’humidité relative",
  "Module 5 - Diagnostic de la tête et du pied",
  "Module 6 - Humidité relative de conservation et de dégustation",
  "Module 7 - Conseil client et service professionnel",
  "Module 8 - Cadre scientifique des accords",
  "Module 9 - Science de la stabilisation, thermodynamique et méthodologie Peak-Flavour",
];

function numberedModule(slug) {
  const match = String(slug || "").trim().match(/^(module-)([0-9]+)$/i);
  if (!match) return null;
  const number = Number(match[2]);
  if (!Number.isSafeInteger(number) || number >= Number.MAX_SAFE_INTEGER) return null;
  return { number, prefix: match[1], width: match[2].length };
}

function nextModuleSuggestion(form, candidates = []) {
  const modules = Array.isArray(form.modules) ? form.modules : [];
  const course = String(form.course || "").trim().toLowerCase();
  const language = String(form.language || "en").trim().toLowerCase();
  const numbered = modules.map((module) => numberedModule(module?.slug)).filter(Boolean);
  const latest = numbered.reduce((highest, module) => !highest || module.number > highest.number ? module : highest, null);

  // Course-specific suggestions are drawn only from matching course AND language records.
  // A candidate assignment is evidence of an existing convention, not proof a PDF exists.
  const peers = [];
  for (const candidate of candidates) {
    if (String(candidate.course || "").trim().toLowerCase() !== course ||
        String(candidate.language || "en").trim().toLowerCase() !== language ||
        !Array.isArray(candidate.modules)) continue;
    for (const module of candidate.modules) {
      const slug = String(module?.slug || "").trim();
      const position = numberedModule(slug);
      if (position) peers.push({ slug, title: String(module?.title || "").trim(), ...position });
    }
  }

  // Continue from the highest assigned number, even when rows were reordered or removed.
  // The established CCS template starts at module-0. For other empty courses use
  // the lowest known number in matching records, or module-0 if none are available.
  const firstKnown = peers.reduce((lowest, module) => Math.min(lowest, module.number), Infinity);
  const number = latest ? latest.number + 1 :
    modules.length ? modules.length :
    course === "ccs" ? 0 : Number.isFinite(firstKnown) ? firstKnown : 0;
  const expected = (latest?.prefix || "module-") + String(number).padStart(latest?.width || 1, "0");
  const matching = peers.filter((module) => module.number === number);
  const exactMatches = matching.filter((module) => module.slug === expected);
  const possible = exactMatches.length ? exactMatches : matching;
  const slugs = [...new Set(possible.map((module) => module.slug))];
  const slug = slugs.length === 1 ? slugs[0] : expected;
  const sameSlug = possible.filter((module) => module.slug === slug);
  const titles = [...new Set(sameSlug.map((module) => module.title)
    .filter((title) => title && !/^module[ -]*[0-9]+$/i.test(title)))];

  if (slugs.length === 1 && titles.length === 1) {
    return { module: { slug, title: titles[0] }, note: "Suggested from existing candidate records for the same course and language. Verify the module is published." };
  }

  // Use the original admin template only for CCS; never copy CCS titles into
  // unrelated courses. Preserve the language of the suggested display title.
  const template = course === "ccs" ? DEFAULT_MODULES.find((module) => numberedModule(module.slug)?.number === number) : null;
  if (template && (language === "en" || language === "fr")) {
    const title = language === "fr" ? CCS_FRENCH_TITLES[number] : template.title;
    return {
      module: { slug, title },
      note: language === "fr"
        ? "Suggested French display title from the CCS template. Verify it matches the published French material."
        : "Suggested from the original CCS template. Verify the module is published.",
    };
  }

  // Always provide the next numbered row, even without a known title.
  return { module: { slug, title: "Module " + number },
    note: "No consistent title found for this course and language. Confirm the module slug and enter the published title before saving." };
}

const STATUS = {
  active: { label: "Active", detail: "More than 30 days remaining" },
  expiring: { label: "Expiring soon", detail: "Within the next 30 days" },
  expired: { label: "Expired", detail: "Access validity has ended" },
  unknown: { label: "Unknown", detail: "Expiry unavailable" },
  pending: { label: "Pending onboarding", detail: "Course access locked" },
  revoked: { label: "Revoked", detail: "Access withdrawn" },
};

function blankCandidate() {
  return {
    token: "", candidateId: "", name: "", email: "", course: "ccs",
    language: "en", expiresAt: DEFAULT_EXPIRY,
    modules: [],
  };
}

function candidateForm(item) {
  return {
    token: String(item.token || ""),
    revision: Number(item.revision || 0),
    candidateId: String(item.candidateId || ""),
    name: String(item.name || ""),
    email: String(item.email || ""),
    course: String(item.course || "ccs"),
    language: String(item.language || "en"),
    expiresAt: String(item.expiresAt || ""),
    modules: Array.isArray(item.modules)
      ? item.modules.map((module) => ({
          slug: String(module?.slug || ""), title: String(module?.title || ""),
        }))
      : [],
  };
}

function accessStatus(item, now) {
  if (item.revokedAt) return "revoked";
  if (item.onboarding && item.onboarding.stage !== "active") return "pending";
  if (item.expired === true) return "expired";
  const end = Date.parse(item.expiresAt || "");
  if (!Number.isFinite(end)) return "unknown";
  if (end <= now) return "expired";
  return end - now <= 30 * DAY ? "expiring" : "active";
}

function dateLabel(value) {
  const timestamp = Date.parse(value || "");
  if (!Number.isFinite(timestamp)) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit", month: "short", year: "numeric", timeZone: "UTC",
  }).format(timestamp);
}

function datePart(value) {
  const time = Date.parse(value || "");
  return Number.isFinite(time) ? new Date(time).toISOString().slice(0, 10) : "";
}

function changeExpiryDate(value, previous) {
  if (!value) return "";
  const date = Date.parse(previous || "");
  const time = Number.isFinite(date) ? new Date(date).toISOString().slice(11) : "00:00:00.000Z";
  return value + "T" + time;
}

function languageLabel(value) {
  const language = String(value || "en").toLowerCase();
  return ({ en: "English", fr: "Français" })[language] || language.toUpperCase();
}

function initials(name) {
  return String(name || "?").trim().split(/\s+/).filter(Boolean).slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase()).join("") || "?";
}

function sessionWrite(key) {
  try {
    if (key) window.sessionStorage.setItem(SESSION_KEY, key);
    else window.sessionStorage.removeItem(SESSION_KEY);
  } catch { /* The current in-memory session still works. */ }
}

async function portalRequest(path, key, options = {}) {
  const { payload, signal } = options;
  const response = await fetch(path, {
    method: payload ? "POST" : "GET",
    cache: "no-store",
    signal,
    headers: {
      "x-admin-key": key,
      ...(payload ? { "Content-Type": "application/json" } : {}),
    },
    ...(payload ? { body: JSON.stringify(payload) } : {}),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data?.ok) {
    const error = new Error(
      typeof data?.error === "string" ? data.error : "Request failed (" + response.status + ")."
    );
    error.status = response.status;
    throw error;
  }
  return data;
}

function Icon({ name, size = 18 }) {
  const paths = {
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    refresh: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.4 8a7 7 0 0 1 11.8-3L20 8M4 16l2.8 3A7 7 0 0 0 18.6 16"/></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    alert: <><circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 4h.01"/></>,
    key: <><circle cx="8" cy="15" r="4"/><path d="m11 12 9-9m-4 4 3 3m-6 0 3 3"/></>,
    logout: <><path d="M10 17l5-5-5-5m5 5H3m11-8h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5"/></>,
    edit: <><path d="m13 6 5 5M4 20l5-1 11-11a2 2 0 0 0-5-5L4 14l-1 6Z"/></>,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    left: <path d="m15 18-6-6 6-6"/>,
    right: <path d="m9 18 6-6-6-6"/>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
    eyeOff: <><path d="m3 3 18 18M9.5 5.4A11 11 0 0 1 12 5c6.5 0 10 7 10 7a16 16 0 0 1-2.6 3.5M6 6.5C3.4 8.6 2 12 2 12s3.5 7 10 7c1.5 0 3-.4 4.3-1"/></>,
    trash: <><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/></>,
    book: <><path d="M3 5a5 5 0 0 1 5-2h4v17H7a4 4 0 0 0-4 1zm18 0a5 5 0 0 0-5-2h-4v17h5a4 4 0 0 1 4 1z"/></>,
  };
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

function Button({ children, icon, variant = "", className = "", type = "button", ...props }) {
  return <button type={type} className={["ica-btn", variant && "ica-btn-" + variant, className].filter(Boolean).join(" ")} {...props}>
    {icon && <Icon name={icon} size={16}/>} {children}
  </button>;
}

function Notice({ error = false, children, onDismiss }) {
  if (!children) return null;
  return <div className={"ica-notice " + (error ? "ica-notice-error" : "")} role={error ? "alert" : "status"}>
    <Icon name={error ? "alert" : "check"}/><span>{children}</span>
    {onDismiss && <button type="button" className="ica-icon-btn" aria-label="Dismiss notification" onClick={onDismiss}><Icon name="close" size={16}/></button>}
  </div>;
}

function StatusPill({ status }) {
  return <span className={"ica-status ica-status-" + status}><span aria-hidden="true"/>{STATUS[status].label}</span>;
}

function Metric({ label, value, icon, tone, detail, selected, onClick }) {
  return <button type="button" className={"ica-metric " + (selected ? "ica-metric-selected" : "")} aria-pressed={selected} onClick={onClick}>
    <div className="ica-metric-top"><span>{label}</span><span className={"ica-metric-icon ica-tone-" + tone}><Icon name={icon}/></span></div>
    <strong>{value.toLocaleString()}</strong><small>{detail}</small>
  </button>;
}

function Field({ label, hint, children, wide = false }) {
  return <label className={"ica-field" + (wide ? " ica-field-wide" : "")}>
    <span>{label}</span>{children}{hint && <small>{hint}</small>}
  </label>;
}

function Modal({ title, subtitle, onClose, children, busy, compact = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);
  return <dialog ref={ref} className={"ica-dialog" + (compact ? " ica-dialog-compact" : "")}
      aria-labelledby="ica-dialog-title" onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }}>
    <div className="ica-dialog-header">
      <div><h2 id="ica-dialog-title">{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
      <button type="button" className="ica-icon-btn" disabled={busy} aria-label="Close dialog" onClick={onClose}><Icon name="close" size={22}/></button>
    </div>
    {children}
  </dialog>;
}

function AccessDetails({ candidate, loginUrl, copy }) {
  const [reveal, setReveal] = useState(false);
  useEffect(() => setReveal(false), [candidate.token]);
  function emailAccess() {
    const subject = encodeURIComponent("ICSI Candidate Portal Access");
    const body = encodeURIComponent("Hello " + (candidate.name || "") + ",\n\nYour access to the ICSI Candidate Portal is now active.\n\nLogin URL:\n" +
      loginUrl + "\n\nAccess Token:\n" + candidate.token + "\n\nPlease keep this token confidential.\n\nBest regards,\nICSI");
    window.location.href = "mailto:" + encodeURIComponent(candidate.email) + "?subject=" + subject + "&body=" + body;
  }
  return <section className="ica-access">
    <div className="ica-section-heading"><span className="ica-section-icon"><Icon name="key"/></span><div><h3>Candidate access</h3><p>Share these saved credentials privately with the candidate.</p></div></div>
    <div className="ica-credential"><div><small>Login URL</small><span>{loginUrl || "/portal/login"}</span></div>
      <Button icon="copy" onClick={() => copy(loginUrl, "Login URL copied.")} disabled={!loginUrl}>Copy</Button>
    </div>
    <div className="ica-credential"><div><small>Access token</small><span className="ica-token">{reveal ? candidate.token : "••••••••••••••••"}</span></div>
      <button type="button" className="ica-icon-btn" aria-label={reveal ? "Hide access token" : "Show access token"} aria-pressed={reveal} onClick={() => setReveal(!reveal)}><Icon name={reveal ? "eyeOff" : "eye"}/></button>
      <Button icon="copy" onClick={() => copy(candidate.token, "Access token copied.")}>Copy</Button>
    </div>
    <div className="ica-actions">
      <Button icon="copy" onClick={() => copy(loginUrl + "\n\nToken: " + candidate.token, "Access details copied.")} disabled={!loginUrl}>Copy access details</Button>
      <Button icon="mail" onClick={emailAccess} disabled={!loginUrl || !candidate.email}>Email access details</Button>
    </div>
  </section>;
}

function CandidateEditor({ item, courses, languages, candidates = [], loginUrl, onSave, onClose, busy, copy }) {
  const [form, setForm] = useState(() => item ? candidateForm(item) : blankCandidate());
  const [baseline, setBaseline] = useState(() => JSON.stringify(form));
  const [saved, setSaved] = useState(() => item?.token ? candidateForm(item) : null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [rate, setRate] = useState("");
  const [ndaLanguage, setNdaLanguage] = useState("");
  const registrationId = useRef(null);
  const [savedWithoutToken, setSavedWithoutToken] = useState(false);
  const [moduleNotice, setModuleNotice] = useState("");
  const bodyRef = useRef(null);
  const previousToken = useRef(saved?.token || "");
  useEffect(() => { if (error) bodyRef.current?.scrollTo({ top: 0, behavior: "auto" }); }, [error]);
  useEffect(() => {
    if (saved?.token && !previousToken.current) bodyRef.current?.querySelector(".ica-access")?.scrollIntoView({ block: "nearest" });
    previousToken.current = saved?.token || "";
  }, [saved?.token]);
  const dirty = JSON.stringify(form) !== baseline;

  function update(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setError("");
    setMessage("");
    if (field === "modules" || field === "course" || field === "language") setModuleNotice("");
  }
  function addModule() {
    const next = nextModuleSuggestion(form, candidates);
    setForm((previous) => ({
      ...previous,
      modules: [...previous.modules, nextModuleSuggestion(previous, candidates).module],
    }));
    setError("");
    setMessage("");
    setModuleNotice(next.note);
  }
  function updateModule(index, field, value) {
    update("modules", form.modules.map((module, i) => i === index ? { ...module, [field]: value } : module));
  }
  function requestClose() {
    if (busy) return;
    if ((!dirty && !rate && !ndaLanguage) || window.confirm("Discard unsaved candidate changes?")) onClose();
  }
  async function save(event) {
    event.preventDefault();
    if (savedWithoutToken) return;
    setError(""); setMessage("");
    const modules = form.modules.map((module) => ({
      slug: module.slug.trim(), title: module.title.trim(),
    })).filter((module) => module.slug || module.title);

    if (!form.candidateId.trim() || !form.name.trim() || !form.course.trim()) {
      setError("Enter a candidate ID, full name and course."); return;
    }
    if (!Number.isFinite(Date.parse(form.expiresAt))) {
      setError("Enter a valid expiry timestamp."); return;
    }
    if (!item && (!rate || !form.email.trim() || Date.parse(form.expiresAt) <= Date.now())) {
      setError("Select a payment rate, enter the candidate email, and choose a future access expiry."); return;
    }
    if (modules.some((module) => !module.slug || !module.title)) {
      setError("Each module must have both a slug and a title. Remove incomplete rows or complete them."); return;
    }
    if (new Set(modules.map((module) => module.slug)).size !== modules.length) {
      setError("Module slugs must be unique."); return;
    }

    const payload = {
      token: item ? form.token.trim() : undefined,
      revision: item ? form.revision : undefined,
      candidate: {
        candidateId: form.candidateId.trim(), name: form.name.trim(), email: form.email.trim(),
        course: form.course.trim().toLowerCase(), language: form.language.trim().toLowerCase() || "en",
        expiresAt: form.expiresAt.trim(), modules: item ? modules : [],
      },
    };
    try {
      if (!item) {
        registrationId.current ||= window.crypto.randomUUID();
        payload.onboarding = { registrationId: registrationId.current, rate, ndaLanguage: ndaLanguage || form.language };
      }
      const result = await onSave(payload, Boolean(item));
      if (!result) return;
      if (!item) return; // Parent opens the durable onboarding record.
      const next = candidateForm(result.candidate);
      setForm(next);
      setBaseline(JSON.stringify(next));
      setSaved(next.token ? next : null);
      setSavedWithoutToken(!next.token);
      setMessage(next.token ? "Candidate saved successfully." : "Candidate saved. No access token was returned; check the directory before creating another record.");
    } catch (err) { setError(err.message || "Could not save candidate."); }
  }

  return <Modal title={saved ? "Edit candidate" : "New candidate"}
    subtitle={saved ? (saved.candidateId || saved.name || "Manage candidate and course access") : "Register a candidate and automatically email the selected payment link."}
    onClose={requestClose} busy={busy}>
    <form onSubmit={save} className="ica-editor-form">
      <div className="ica-dialog-body" ref={bodyRef}>
        <Notice error onDismiss={() => setError("")}>{error}</Notice>
        <fieldset disabled={busy || savedWithoutToken} className="ica-fieldset">
          <section className="ica-editor-section">
            <div className="ica-section-heading"><span className="ica-section-icon"><Icon name="users"/></span><div><h3>Candidate information</h3><p>{item?.onboarding?"Identity is fixed to the accepted NDA.":"Identity and contact details."}</p></div></div>
            <div className="ica-form-grid">
              <Field label="Candidate ID *"><input readOnly={Boolean(item?.onboarding)} required value={form.candidateId} onChange={(e) => update("candidateId", e.target.value)} placeholder="CCS-2026-016"/></Field>
              <Field label="Full name *"><input readOnly={Boolean(item?.onboarding)} required value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Candidate full name"/></Field>
              <Field label={item ? "Email address" : "Email address *"} wide><input readOnly={Boolean(item?.onboarding)} required={!item} type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="candidate@example.com"/></Field>
            </div>
          </section>
          <section className="ica-editor-section">
            <div className="ica-section-heading"><span className="ica-section-icon"><Icon name="book"/></span><div><h3>Course configuration</h3><p>Programme, language and portal validity.</p></div></div>
            <div className="ica-form-grid">
              <Field label="Course folder *" hint="Must match the portal folder (e.g. ccs, acs, amc).">
                <input readOnly={Boolean(item?.onboarding)} required list="ica-course-options" value={form.course} onChange={(e) => update("course", e.target.value)} placeholder="ccs"/>
                <datalist id="ica-course-options">{[...new Set(["ccs", "acs", "amc", ...courses])].map((course) => <option key={course} value={course}/>)}</datalist>
              </Field>
              <Field label="Module language"><select value={form.language} onChange={(e) => update("language", e.target.value)}>
                {[...new Set(["en", "fr", ...languages, form.language])].map((language) => <option key={language} value={language}>{languageLabel(language)} ({language.toUpperCase()})</option>)}
              </select></Field>
              <Field label="Expiry date (UTC)" hint="Changing the date retains the timestamp’s UTC time.">
                <input type="date" value={datePart(form.expiresAt)} onChange={(e) => update("expiresAt", changeExpiryDate(e.target.value, form.expiresAt))}/>
              </Field>
              <Field label="Expiry timestamp" hint="ISO timestamp; enter an exact expiry time.">
                <input value={form.expiresAt} onChange={(e) => update("expiresAt", e.target.value)} placeholder={DEFAULT_EXPIRY}/>
              </Field>
            </div>
          </section>
          {!item && <section className="ica-editor-section">
            <div className="ica-section-heading"><span className="ica-section-icon"><Icon name="mail"/></span><div><h3>Onboarding and payment</h3><p>Select the rate and undertaking language. The payment request will be emailed immediately.</p></div></div>
            <div className="ica-form-grid">
              <Field label="Payment rate *" hint="Uses the configured Stripe link for this course."><select required value={rate} onChange={e=>setRate(e.target.value)}><option value="">Choose a rate</option><option value="standard">Standard rate</option><option value="discounted">Discounted rate</option></select></Field>
              <Field label="NDA language"><select value={ndaLanguage||form.language} onChange={e=>setNdaLanguage(e.target.value)}><option value="en">English (EN)</option><option value="fr">Français (FR)</option></select></Field>
            </div>
            <div className="ica-onboarding-lock"><Icon name="shield"/> <span>Access remains locked until payment is confirmed and the candidate accepts the NDA. {String(form.course||"").trim().toLowerCase()==="ccs"?"Modules 0–5 and login details are then issued automatically.":"Module 0 and login details are then issued automatically."}</span></div>
          </section>}
          {item &&           <section className="ica-editor-section">
            <div className="ica-section-heading"><span className="ica-section-icon"><Icon name="book"/></span><div><h3>Course modules <span className="ica-count">{form.modules.length}</span></h3><p>Confirm the slugs and titles match the selected course and language.</p></div></div>
            <div className="ica-module-list">
              <div className="ica-module-labels"><span>Module slug</span><span>Display title</span><span/></div>
              {form.modules.map((module, index) => <div className="ica-module-row" key={index}>
                <input aria-label={"Module " + (index + 1) + " slug"} value={module.slug} placeholder="module-1" onChange={(e) => updateModule(index, "slug", e.target.value)}/>
                <textarea rows={2} aria-label={"Module " + (index + 1) + " title"} value={module.title} placeholder="Module title" onChange={(e) => updateModule(index, "title", e.target.value)}/>
                <button type="button" className="ica-icon-btn ica-danger-text" aria-label={"Remove module " + (index + 1)} onClick={() => update("modules", form.modules.filter((_, i) => i !== index))}><Icon name="trash" size={17}/></button>
              </div>)}
              {!form.modules.length && <p className="ica-help">No modules configured.</p>}
            </div>
            <Button icon="plus" onClick={addModule}>Add module</Button>
            {moduleNotice && <p className="ica-help" role="status" style={{ marginTop: 8 }}>{moduleNotice}</p>}
          </section>
          }
          {item && saved?.token && <AccessDetails candidate={saved} loginUrl={loginUrl}
            copy={async (value, label) => {
              try { await copy(value); setMessage(label); setError(""); }
              catch (err) { setError(err.message); }
            }}/>}
        </fieldset>
      </div>
      <div className="ica-dialog-footer">
        <span className="ica-help" role="status">{message || (savedWithoutToken ? "Saved — check directory for token" : dirty ? "Unsaved changes" : saved ? "Saved record" : "Payment email sent on registration")}</span>
        <div className="ica-actions">
          <Button onClick={requestClose} disabled={busy}>{(saved || savedWithoutToken) && !dirty ? "Done" : "Cancel"}</Button>
          <Button variant="primary" type="submit" icon="check" disabled={busy || savedWithoutToken}>{busy ? "Saving…" : saved ? "Save changes" : "Register & send payment link"}</Button>
        </div>
      </div>
    </form>
  </Modal>;
}


function onboardingStage(item) {
  if (item.revokedAt) return "revoked";
  return item.onboarding?.stage || "legacy";
}
const WORKFLOW_LABEL = { awaiting_payment:"Awaiting payment", awaiting_nda:"Awaiting NDA", active:"Onboarded", revoked:"Revoked", legacy:"Existing enrolment" };
function emailLabel(email) {
  if (!email) return "Not yet queued";
  return email.state==="sent"?"Submitted to Resend":email.state==="failed"?"Submission failed":"Queued";
}
function when(value) {
  return value ? new Date(value).toLocaleString("en-GB") : "—";
}
function OnboardingDialog({ candidate, busy, loading, onClose, onAction, onRefresh }) {
  const [reference,setReference]=useState("");
  const [error,setError]=useState("");
  const [message,setMessage]=useState("");
  const [archive,setArchive]=useState(null);
  const o=candidate.onboarding, stage=onboardingStage(candidate);
  const locked=busy||loading, nda=o.nda;
  const ndaExpired=nda && !nda.acceptedAt && Date.parse(nda.expiresAt)<=Date.now();
  useEffect(()=>{setArchive(null);},[nda?.issuedAt,nda?.acceptedAt]);
  async function action(name,prompt) {
    if(locked)return;
    if(prompt&&!window.confirm(prompt))return;
    setError("");setMessage("");
    try {
      const result=await onAction(candidate.token,name,{reference});
      if(!result)return;
      if(name==="archive"){setArchive(result.archive);return;}
      const updated=result.candidate;
      const mail=name==="confirm_payment"||name==="reissue_nda"||name==="retry_nda"?updated?.onboarding?.nda?.email:
        name==="retry_payment"?updated?.onboarding?.payment?.email:updated?.onboarding?.accessEmail;
      setMessage(mail?.state==="failed"?"Record updated. Email submission failed; retry below.":mail?.state==="sent"?"Record updated. Email submitted to Resend.":"Record updated. Check email status.");
    } catch(err){setError(err.message||"Action failed.");}
  }
  function downloadArchive(){
    const d=archive.document;
    const text=["ICSI acceptance record","Document SHA-256: "+archive.digest,"Issued: "+archive.issuedAt,"Accepted: "+(archive.acceptedAt||"Not accepted"),"--- Original document (digest covers this text only) ---",archive.text].join("\n\n");
    const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download="ICSI_NDA_"+String(d.candidateId).replace(/[^a-z0-9_-]/gi,"_")+".txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  const resendPrompt="Send or retry this email? If the provider already accepted an earlier attempt, a fresh resend may produce another message.";
  return <Modal title="Candidate onboarding" subtitle={candidate.name+" · "+candidate.candidateId} onClose={onClose} busy={busy}>
    <div className="ica-dialog-body">
      <Notice error>{error}</Notice><Notice>{message}</Notice>
      <div className="ica-onboarding-lock"><Icon name={stage==="active"?"check":"shield"}/><span><strong>{WORKFLOW_LABEL[stage]}</strong> · Registered {when(o.registeredAt)}</span></div>
      <section className="ica-workflow-step">
        <div className="ica-section-heading"><span className="ica-section-icon"><Icon name="mail"/></span><div><h3>1. Payment request</h3><p>{o.payment.rate==="standard"?"Standard rate":"Discounted rate"} · {emailLabel(o.payment.email)}</p></div></div>
        {o.payment.email?.sentAt&&<p className="ica-help">Email submitted: {when(o.payment.email.sentAt)}</p>}
        {o.payment.email?.lastError&&<p className="ica-help ica-danger-text">{o.payment.email.lastError}</p>}
        {stage==="awaiting_payment"&&<Button icon="refresh" disabled={locked} onClick={()=>action("retry_payment",resendPrompt)}>{o.payment.email?.state==="sent"?"Resend payment link":"Retry payment email"}</Button>}
      </section>
      <section className="ica-workflow-step">
        <div className="ica-section-heading"><span className="ica-section-icon"><Icon name="check"/></span><div><h3>2. Payment confirmation</h3><p>{o.payment.confirmedAt?"Confirmed "+when(o.payment.confirmedAt):"Awaiting admin confirmation"}</p></div></div>
        {o.payment.reference&&<p className="ica-help">Reference: {o.payment.reference}</p>}
        {stage==="awaiting_payment"&&<>
          <Field label="Payment reference (optional)"><input value={reference} maxLength={240} disabled={locked} onChange={e=>setReference(e.target.value)} placeholder="Stripe payment or receipt reference"/></Field>
          <Button variant="primary" icon="check" className="ica-workflow-cta" disabled={locked} onClick={()=>action("confirm_payment","Confirm that you have verified receipt of payment? This will automatically send the selected NDA.")}>Confirm payment & send NDA</Button>
        </>}
      </section>
      <section className="ica-workflow-step">
        <div className="ica-section-heading"><span className="ica-section-icon"><Icon name="book"/></span><div><h3>3. Confidentiality undertaking</h3><p>{languageLabel(o.ndaLanguage)} · {nda?.acceptedAt?"Accepted":nda?emailLabel(nda.email):"Not issued"}</p></div></div>
        {nda&&<div className="ica-workflow-meta"><span>Issued: {when(nda.issuedAt)}</span><span>Link expires: {when(nda.expiresAt)}</span><span>Accepted: {when(nda.acceptedAt)}</span><span>Version: {nda.version}</span></div>}
        {stage==="awaiting_nda"&&<div className="ica-actions ica-workflow-cta">
          <Button icon="refresh" disabled={locked||ndaExpired} onClick={()=>action("retry_nda",resendPrompt)}>{nda?.email?.state==="sent"?"Resend NDA":"Retry NDA email"}</Button>
          <Button icon="key" disabled={locked} onClick={()=>action("reissue_nda","Issue a new NDA link? The previous link will no longer be valid.")}>{ndaExpired?"Issue new link (expired)":"Reissue NDA link"}</Button>
        </div>}
        {nda&&<Button className="ica-workflow-cta" icon="book" disabled={locked} onClick={()=>action("archive")}>View {nda.acceptedAt?"accepted":"issued"} NDA</Button>}
        {archive&&<div className="ica-archive"><strong>{archive.document.title}</strong><p className="ica-help">Accepted: {when(archive.acceptedAt)} · {archive.document.version}</p><p className="ica-help" style={{overflowWrap:"anywhere"}}>SHA-256: {archive.digest}</p><p>{archive.document.candidateName} · {archive.document.candidateEmail}</p><p>{archive.document.greeting}</p>{archive.document.intro.map((p,i)=><p key={i}>{p}</p>)}<strong>{archive.document.lead}</strong><ol>{archive.document.terms.map((term,i)=><li key={i}>{term}</li>)}</ol><p>{archive.document.closing}</p><strong>{archive.document.declarationTitle}</strong><p>{archive.document.declaration}</p><Button icon="copy" onClick={downloadArchive}>Download archived text</Button></div>}
      </section>
      <section className="ica-workflow-step">
        <div className="ica-section-heading"><span className="ica-section-icon"><Icon name="key"/></span><div><h3>4. Course activation</h3><p>{stage==="active"?(o.initialModuleCount===6?"Modules 0–5":"Module 0")+" assigned automatically · "+when(o.activatedAt):stage==="revoked"?"Access revoked":"Locked until NDA acceptance · "+(o.initialModuleCount===6?"Modules 0–5":"Module 0")}</p></div></div>
        {o.accessEmail&&<p className="ica-help">Access email: {emailLabel(o.accessEmail)}{o.accessEmail.sentAt?" · "+when(o.accessEmail.sentAt):""}</p>}
        {stage==="active"&&<Button icon="mail" className="ica-workflow-cta" disabled={locked} onClick={()=>action("retry_access",resendPrompt)}>{o.accessEmail?.state==="sent"?"Resend access email":"Retry access email"}</Button>}
      </section>
    </div>
    <div className="ica-dialog-footer"><span className="ica-help">Email status shows provider submission, not delivery.</span><div className="ica-actions"><Button icon="refresh" onClick={onRefresh} disabled={locked}>Refresh status</Button><Button variant="primary" onClick={onClose} disabled={busy}>Done</Button></div></div>
  </Modal>;
}

export default function AdminCandidates() {
  const [adminKey, setAdminKey] = useState("");
  const [keyDraft, setKeyDraft] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [lastSync, setLastSync] = useState(null);
  const [portalBase, setPortalBase] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [editor, setEditor] = useState(null);
  const [revoke, setRevoke] = useState(null);
  const [revokeError, setRevokeError] = useState("");
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState("all");
  const [language, setLanguage] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("name");
  const [pageSize, setPageSize] = useState(15);
  const [page, setPage] = useState(1);
  const [workflowToken,setWorkflowToken]=useState(null);
  const [workflowFilter,setWorkflowFilter]=useState("all");
  const readRef = useRef(null);
  const mutationRef = useRef(false);
  const editorCounter = useRef(0);

  const signOut = useCallback((message = "") => {
    readRef.current?.abort();
    readRef.current = null;
    sessionWrite("");
    setAdminKey(""); setKeyDraft(""); setShowKey(false);
    setItems([]); setEditor(null); setRevoke(null); setWorkflowToken(null);setWorkflowFilter("all");
    setLastSync(null); setLoading(false); setAuthLoading(false);
    setSuccess(""); setError(message);
    setQuery(""); setCourse("all"); setLanguage("all"); setStatus("all");
    setSort("name"); setPage(1); setRevokeError("");
  }, []);

  const fetchList = useCallback(async (key, { connecting = false } = {}) => {
    readRef.current?.abort();
    const controller = new AbortController();
    readRef.current = controller;
    setLoading(true);
    setError("");
    try {
      const data = await portalRequest("/api/portal/admin/inspect?_ts=" + Date.now(), key, { signal: controller.signal });
      if (controller.signal.aborted || readRef.current !== controller) return false;
      if (data.candidates != null && !Array.isArray(data.candidates)) throw new Error("Unexpected candidate list response.");
      setItems(data.candidates || []);
      setNow(Date.now()); setLastSync(new Date());
      if (connecting) {
        setAdminKey(key); setKeyDraft(""); setShowKey(false);
        sessionWrite(key);
      }
      return true;
    } catch (err) {
      if (controller.signal.aborted || readRef.current !== controller) return false;
      const message = err.message || "Unable to load candidates.";
      if (err.status === 401 || err.status === 403) {
        signOut(connecting ? "Admin access denied. Check your key." : "Admin session rejected. Please reconnect.");
      } else {
        if (connecting) sessionWrite("");
        setError(message);
      }
      return false;
    } finally {
      if (readRef.current === controller) {
        readRef.current = null;
        setLoading(false); setAuthLoading(false);
      }
    }
  }, [signOut]);

  useEffect(() => {
    setPortalBase(window.location.origin);
    let stored = "";
    try { stored = window.sessionStorage.getItem(SESSION_KEY) || ""; } catch {}
    if (stored) {
      fetchList(stored, { connecting: true });
    } else setAuthLoading(false);
    return () => { readRef.current?.abort(); readRef.current = null; };
  }, [fetchList]);

  useEffect(() => {
    if (!adminKey) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 60000);
    return () => window.clearInterval(timer);
  }, [adminKey]);

  useEffect(()=>{
    if(!adminKey||!workflowToken||busy)return undefined;
    const timer=window.setInterval(()=>{if(!readRef.current)fetchList(adminKey);},20000);
    return()=>window.clearInterval(timer);
  },[adminKey,workflowToken,busy,fetchList]);

  const connect = (event) => {
    event.preventDefault();
    if (loading || authLoading || !keyDraft.trim()) return;
    fetchList(keyDraft.trim(), { connecting: true });
  };

  const allCandidates = useMemo(() => items.map((item) => ({
    ...item, computedStatus: accessStatus(item, now),
  })), [items, now]);
  const counts = useMemo(() => allCandidates.reduce((totals, item) => {
    totals[item.computedStatus]++; return totals;
  }, { active: 0, expiring: 0, expired: 0, unknown: 0, pending: 0, revoked:0 }), [allCandidates]);

  const workflowCounts = useMemo(()=>items.reduce((counts,item)=>{counts[onboardingStage(item)]++;return counts;},{awaiting_payment:0,awaiting_nda:0,active:0,revoked:0,legacy:0}),[items]);
  const currentWorkflow=items.find(item=>item.token===workflowToken&&item.onboarding);
  const courses = useMemo(() => [...new Set(items.map((item) => String(item.course || "").toLowerCase()).filter(Boolean))].sort(), [items]);
  const languages = useMemo(() => [...new Set(items.map((item) => String(item.language || "en").toLowerCase()))].sort(), [items]);

  const filtered = useMemo(() => {
    const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return allCandidates.filter((item) => {
      const searchable = [item.name, item.email, item.candidateId, item.course].join(" ").toLowerCase();
      return words.every((word) => searchable.includes(word)) &&
        (course === "all" || String(item.course || "").toLowerCase() === course) &&
        (language === "all" || String(item.language || "en").toLowerCase() === language) &&
        (status === "all" || status === item.computedStatus) && (workflowFilter==="all"||onboardingStage(item)===workflowFilter);
    }).sort((a, b) => {
      const byName = String(a.name || "").localeCompare(String(b.name || ""), undefined, { sensitivity: "base" });
      if (sort === "id") return String(a.candidateId || "").localeCompare(String(b.candidateId || ""), undefined, { numeric: true }) || byName;
      if (sort === "expiry") {
        const aDate = Date.parse(a.expiresAt || ""), bDate = Date.parse(b.expiresAt || "");
        return (Number.isFinite(aDate) ? aDate : Infinity) - (Number.isFinite(bDate) ? bDate : Infinity) || byName;
      }
      return byName || String(a.candidateId || "").localeCompare(String(b.candidateId || ""));
    });
  }, [allCandidates, query, course, language, status, sort,workflowFilter]);

  useEffect(() => { setPage(1); }, [query, course, language, status, sort, pageSize,workflowFilter]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  useEffect(() => { if (page > pageCount) setPage(pageCount); }, [page, pageCount]);
  const start = (safePage - 1) * pageSize;
  const visible = filtered.slice(start, start + pageSize);
  const loginUrl = portalBase ? portalBase + "/portal/login" : "";
  const hasFilters = Boolean(query || course !== "all" || language !== "all" || status !== "all" || workflowFilter !== "all");

  function clearFilters() {
    setQuery(""); setCourse("all"); setLanguage("all"); setStatus("all");setWorkflowFilter("all"); setPage(1);
  }
  function openEditor(item = null) {
    setSuccess(""); setEditor({ id: ++editorCounter.current, item });
  }
  async function copy(value) {
    if (!value) throw new Error("No access details available.");
    try { await navigator.clipboard.writeText(value); }
    catch { throw new Error("Clipboard access was unavailable. Open the candidate and copy the selected details manually."); }
  }
  async function copyAccess(item) {
    setError(""); setSuccess("");
    try { await copy(loginUrl + "\n\nToken: " + item.token); setSuccess("Access details copied for " + (item.name || item.candidateId) + "."); }
    catch (err) { setError(err.message); }
  }

  function mergeCandidate(next) {
    if(!next?.token)return;
    setItems(previous=>previous.some(item=>item.token===next.token)?previous.map(item=>item.token===next.token?next:item):[...previous,next]);
  }
  async function saveCandidate(payload, editing) {
    if (mutationRef.current || !adminKey) return null;
    mutationRef.current=true;setBusy(true);setError("");setSuccess("");
    try {
      const result=await portalRequest("/api/portal/admin/upsertCandidate",adminKey,{payload});
      mergeCandidate(result.candidate);
      if(!editing){
        setEditor(null);
        setWorkflowToken(result.token);
        setStatus("all");setWorkflowFilter("all");setCourse("all");setLanguage("all");setQuery("");setPage(1);
      }
      await fetchList(adminKey);
      setSuccess(editing?"Candidate saved.":result.candidate?.onboarding?.payment?.email?.state==="failed"?"Candidate registered. Payment email failed; retry in onboarding.":"Candidate registered. Check the payment email status in onboarding.");
      return result;
    }catch(err){
      if(err.status===401||err.status===403)signOut("Admin session rejected. Please reconnect.");
      throw err;
    }finally{mutationRef.current=false;setBusy(false);}
  }
  async function workflowAction(token,action,details) {
    if(mutationRef.current||!adminKey)return null;
    mutationRef.current=true;setBusy(true);setError("");setSuccess("");
    try {
      const result=await portalRequest("/api/portal/admin/onboarding",adminKey,{payload:{token,action,...details}});
      if(action!=="archive"){mergeCandidate(result.candidate);await fetchList(adminKey);}
      return result;
    }catch(err){
      if(err.status===401||err.status===403)signOut("Admin session rejected. Please reconnect.");
      throw err;
    }finally{mutationRef.current=false;setBusy(false);}
  }

  async function confirmRevoke() {
    if (mutationRef.current || !adminKey || !revoke?.token) return;
    mutationRef.current = true; setBusy(true); setRevokeError(""); setSuccess(""); setError("");
    const token = revoke.token;
    try {
      await portalRequest("/api/portal/admin/deleteCandidate", adminKey, { payload: { token } });
      setItems(previous=>previous.map(item=>item.token===token?{...item,revokedAt:new Date().toISOString()}:item));
      setRevoke(null);
      const refreshed = await fetchList(adminKey);
      setSuccess(refreshed ? "Candidate access revoked." : "Access revoked; directory refresh did not complete.");
    } catch (err) {
      if (err.status === 401 || err.status === 403) signOut("Admin session rejected. Please reconnect.");
      else setRevokeError(err.message || "Unable to revoke candidate access.");
    } finally { mutationRef.current = false; setBusy(false); }
  }

  return <Layout>
    <Seo title="ICSI Admin — Candidates" description="Candidate administration panel." path="/admin/candidates"/>
    <div className="icsi-admin">
      <div className="ica-shell">
        <header className="ica-header">
          <div className="ica-brand"><span className="ica-brand-mark">ICSI</span><div><strong>Candidate administration</strong><small>International Cigar Sommelier Institute</small></div></div>
          {adminKey && <div className="ica-session"><span className="ica-connected"><i/> Admin session</span><Button icon="logout" onClick={() => signOut()} disabled={busy}>Sign out</Button></div>}
        </header>
        {!adminKey ? <section className="ica-auth" aria-label="Admin access">
          <div className="ica-auth-card">
            <span className="ica-auth-icon"><Icon name="shield" size={30}/></span>
            <h1>Admin access</h1>
            <p>Sign in with your admin key to manage candidate enrolments and portal access.</p>
            <Notice error onDismiss={() => setError("")}>{error}</Notice>
            <form onSubmit={connect} className="ica-auth-form">
              <Field label="Admin key">
                <span className="ica-input-with-action">
                  <input type={showKey ? "text" : "password"} value={keyDraft} autoComplete="off" placeholder="Enter your admin key" onChange={(e) => setKeyDraft(e.target.value)} required disabled={loading || authLoading}/>
                  <button type="button" className="ica-icon-btn" aria-label={showKey ? "Hide admin key" : "Show admin key"} onClick={() => setShowKey(!showKey)}><Icon name={showKey ? "eyeOff" : "eye"}/></button>
                </span>
              </Field>
              <Button variant="primary" type="submit" icon="key" disabled={loading || authLoading || !keyDraft.trim()}>{loading || authLoading ? "Connecting…" : "Connect to admin portal"}</Button>
            </form>
            <div className="ica-auth-note"><Icon name="shield" size={16}/> Your validated key is retained in this browser tab’s session storage.</div>
          </div>
        </section> : <section className="ica-main" aria-label="Candidate administration">
          <div className="ica-page-heading">
            <div><h1>Candidates</h1><p>Manage registrations, course assignments and candidate access.</p></div>
            <div className="ica-actions">
              <Button icon="refresh" onClick={() => fetchList(adminKey)} disabled={loading || busy}>{loading ? "Refreshing…" : "Refresh"}</Button>
              <Button variant="primary" icon="plus" onClick={() => openEditor()} disabled={loading || busy}>New candidate</Button>
            </div>
          </div>
          <div className="ica-metrics" aria-label="Candidate access overview">
            <Metric label="Total candidates" icon="users" tone="neutral" value={items.length} detail={counts.unknown ? counts.unknown + " with unknown expiry" : "All registered records"} selected={status === "all"} onClick={() => {setStatus("all");setWorkflowFilter("all");}}/>
            <Metric label="Active access" icon="check" tone="green" value={counts.active} detail="More than 30 days remaining" selected={status === "active"} onClick={() => {setStatus("active");setWorkflowFilter("all");}}/>
            <Metric label="Expiring soon" icon="clock" tone="amber" value={counts.expiring} detail="Within the next 30 days" selected={status === "expiring"} onClick={() => {setStatus("expiring");setWorkflowFilter("all");}}/>
            <Metric label="Expired access" icon="alert" tone="red" value={counts.expired} detail="Access validity has ended" selected={status === "expired"} onClick={() => {setStatus("expired");setWorkflowFilter("all");}}/>
          </div>
          <div className="ica-onboard-summary" aria-label="Onboarding workflow">
            <strong>Onboarding</strong>
            {["awaiting_payment","awaiting_nda","active"].map(stage=><Button key={stage} variant={workflowFilter===stage?"primary":""} aria-pressed={workflowFilter===stage} onClick={()=>{setStatus("all");setWorkflowFilter(workflowFilter===stage?"all":stage);}}>{WORKFLOW_LABEL[stage]} <span className="ica-count">{workflowCounts[stage]}</span></Button>)}
          </div>
          <Notice error onDismiss={() => setError("")}>{error}</Notice>
          <Notice onDismiss={() => setSuccess("")}>{success}</Notice>
          <section className="ica-directory" aria-busy={loading}>
            <div className="ica-directory-header">
              <div><h2>Candidate directory <span className="ica-count">{filtered.length}</span></h2><p>{lastSync ? "Last synced " + lastSync.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Not yet synced"}{loading ? " · Refreshing records…" : ""}</p></div>
              <div className="ica-sort"><label htmlFor="ica-sort">Sort by</label><select id="ica-sort" value={sort} onChange={(e) => setSort(e.target.value)}><option value="name">Name (A–Z)</option><option value="id">Candidate ID</option><option value="expiry">Earliest expiry</option></select></div>
            </div>
            <div className="ica-filters">
              <div className="ica-search"><Icon name="search" size={19}/><input type="search" aria-label="Search candidates" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, email or candidate ID…"/></div>
              <label className="ica-filter"><span>Course</span><select aria-label="Filter by course" value={course} onChange={(e) => setCourse(e.target.value)}><option value="all">All courses</option>{courses.map((item) => <option key={item} value={item}>{item.toUpperCase()}</option>)}</select></label>
              <label className="ica-filter"><span>Language</span><select aria-label="Filter by language" value={language} onChange={(e) => setLanguage(e.target.value)}><option value="all">All languages</option>{languages.map((item) => <option key={item} value={item}>{languageLabel(item)}</option>)}</select></label>
              <label className="ica-filter"><span>Access status</span><select aria-label="Filter by access status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">All statuses</option>{Object.keys(STATUS).map((key) => <option key={key} value={key}>{STATUS[key].label}</option>)}</select></label>
              <label className="ica-filter"><span>Onboarding</span><select aria-label="Filter onboarding" value={workflowFilter} onChange={e=>setWorkflowFilter(e.target.value)}><option value="all">All onboarding</option>{Object.entries(WORKFLOW_LABEL).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
              {hasFilters && <Button variant="ghost" onClick={clearFilters} icon="close">Clear</Button>}
            </div>
            {visible.length ? <div className="ica-table-scroll">
              <table className="ica-table" role="table">
                <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Candidate</th><th scope="col" role="columnheader">Course / language</th><th scope="col" role="columnheader">Modules</th><th scope="col" role="columnheader">Access expiry (UTC)</th><th scope="col" role="columnheader">Actions</th></tr></thead>
                <tbody role="rowgroup">{visible.map((item, index) => <tr role="row" key={item.token || item.candidateId + "-" + (start + index)}>
                  <td role="cell"><div className="ica-person"><div className="ica-avatar" aria-hidden="true">{initials(item.name)}</div><div className="ica-person-meta"><strong>{item.name || "Unnamed candidate"}</strong><span>{item.candidateId || "No ID"}{item.email ? " · " + item.email : ""}</span>{item.onboarding&&<span className="ica-workflow-label">{WORKFLOW_LABEL[onboardingStage(item)]}{(onboardingStage(item)==="awaiting_payment"?item.onboarding.payment.email: onboardingStage(item)==="awaiting_nda"?item.onboarding.nda?.email:item.onboarding.accessEmail)?.state==="failed"?" · Email retry required":""}</span>}</div></div></td>
                  <td role="cell"><div className="ica-course-cell"><strong>{String(item.course || "—").toUpperCase()}</strong><span>{languageLabel(item.language)}</span></div></td>
                  <td role="cell"><span className="ica-module-count">{Array.isArray(item.modules) ? item.modules.length : "—"}</span></td>
                  <td role="cell"><div className="ica-expiry"><StatusPill status={item.computedStatus}/><span title={item.expiresAt || "Expiry unavailable"}>{dateLabel(item.expiresAt)}</span></div></td>
                  <td role="cell"><div className="ica-row-actions">
                    {item.onboarding&&<Button icon="book" onClick={()=>setWorkflowToken(item.token)} disabled={busy||loading||!item.token} aria-label={"Onboarding "+(item.name||item.candidateId)}>Onboarding</Button>}
                    <Button icon="edit" onClick={() => openEditor(item)} disabled={busy || loading || !item.token || item.computedStatus==="pending" || item.revokedAt} aria-label={"Edit " + (item.name || item.candidateId)}>Edit</Button>
                    <button type="button" className="ica-icon-btn" title="Copy login URL and token" aria-label={"Copy access for " + (item.name || item.candidateId)} disabled={busy || loading || !item.token || !loginUrl || item.computedStatus==="pending" || item.revokedAt} onClick={() => copyAccess(item)}><Icon name="copy" size={17}/></button>
                    <button type="button" className="ica-icon-btn ica-danger-text" title="Revoke access" aria-label={"Revoke access for " + (item.name || item.candidateId)} disabled={busy || loading || !item.token || item.revokedAt} onClick={() => { setRevokeError(""); setRevoke(item); }}><Icon name="trash" size={17}/></button>
                  </div></td>
                </tr>)}</tbody>
              </table>
            </div> : <div className="ica-empty">
              <span className="ica-empty-icon"><Icon name={loading ? "refresh" : hasFilters ? "search" : "users"} size={28}/></span>
              <h3>{loading ? "Loading candidates…" : hasFilters ? "No matching candidates" : "No candidates found"}</h3>
              <p>{loading ? "Retrieving your candidate directory." : hasFilters ? "Try adjusting your search or filters." : error ? "Refresh the directory to try again." : "Create your first candidate to grant course portal access."}</p>
              {!loading && (hasFilters ? <Button onClick={clearFilters}>Clear filters</Button> : error ? <Button icon="refresh" onClick={() => fetchList(adminKey)}>Try again</Button> : <Button variant="primary" icon="plus" onClick={() => openEditor()}>New candidate</Button>)}
            </div>}
            <footer className="ica-directory-footer">
              <span aria-live="polite">{filtered.length ? "Showing " + (start + 1) + "–" + Math.min(start + pageSize, filtered.length) + " of " + filtered.length + " candidates" : "0 candidates"}</span>
              <div className="ica-pagination"><label htmlFor="ica-page-size">Rows</label><select id="ica-page-size" value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}>{[15, 30, 50, 100].map((size) => <option key={size} value={size}>{size}</option>)}</select><button type="button" className="ica-icon-btn" aria-label="Previous page" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}><Icon name="left"/></button><span>Page {safePage} of {pageCount}</span><button type="button" className="ica-icon-btn" aria-label="Next page" disabled={safePage >= pageCount} onClick={() => setPage(safePage + 1)}><Icon name="right"/></button></div>
            </footer>
          </section>
          <div className="ica-bottom"><span><Icon name="shield" size={15}/> Candidate credentials are confidential. Tokens are hidden from the directory.</span><a href="/portal/login" target="_blank" rel="noreferrer noopener">Open candidate login ↗</a></div>
        </section>}
      </div>
      {adminKey && editor && <CandidateEditor key={editor.id} item={editor.item} courses={courses} languages={languages} candidates={items} loginUrl={loginUrl} busy={busy} onClose={() => setEditor(null)} onSave={saveCandidate} copy={copy}/>}
      {adminKey&&currentWorkflow&&<OnboardingDialog key={workflowToken} candidate={currentWorkflow} busy={busy} loading={loading} onClose={()=>setWorkflowToken(null)} onAction={workflowAction} onRefresh={()=>fetchList(adminKey)}/>}
      {adminKey && revoke && <Modal compact title="Revoke candidate access?" subtitle="This disables the candidate’s portal access and retains the audit record." onClose={() => setRevoke(null)} busy={busy}>
        <div className="ica-dialog-body"><Notice error>{revokeError}</Notice><div className="ica-revoke-card"><strong>{revoke.name || "Candidate"}</strong><span>{revoke.candidateId || "—"}{revoke.email ? " · " + revoke.email : ""}</span><span>{String(revoke.course || "—").toUpperCase()} · {languageLabel(revoke.language)}</span></div><p className="ica-help">Only proceed if you intend to remove this candidate’s access. The record and any NDA audit history will be retained. Portal access will be disabled.</p></div>
        <div className="ica-dialog-footer"><span/><div className="ica-actions"><Button onClick={() => setRevoke(null)} disabled={busy}>Cancel</Button><Button variant="danger" icon="trash" onClick={confirmRevoke} disabled={busy}>{busy ? "Revoking…" : "Revoke access"}</Button></div></div>
      </Modal>}
      <style>{ADMIN_CSS}</style>
    </div>
  </Layout>;
}

const ADMIN_CSS = `
.icsi-admin{--ica-bg:#f6f5f2;--ica-surface:#fff;--ica-ink:#222b28;--ica-muted:#6b746f;--ica-line:#e1e5e0;--ica-brand:#263b33;--ica-brand-dark:#182c24;--ica-gold:#a98b53;--ica-green:#176a46;--ica-red:#a8393b;--ica-amber:#9a5b13;background:var(--ica-bg);color:var(--ica-ink);font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:14px;line-height:1.5;min-height:80vh;margin:0;isolation:isolate}
.icsi-admin *, .icsi-admin *::before,.icsi-admin *::after{box-sizing:border-box}
.icsi-admin h1,.icsi-admin h2,.icsi-admin h3,.icsi-admin p{margin:0;color:inherit}
.icsi-admin button,.icsi-admin input,.icsi-admin select,.icsi-admin textarea{font:inherit;letter-spacing:normal;text-transform:none}
.icsi-admin button{cursor:pointer}
.icsi-admin button:disabled{opacity:.48;cursor:not-allowed}
.icsi-admin :focus-visible{outline:3px solid #b99b61;outline-offset:2px}
.icsi-admin input,.icsi-admin select,.icsi-admin textarea{display:block;width:100%;height:42px;background:#fff;border:1px solid #d8dfda;border-radius:8px;color:var(--ica-ink);padding:9px 12px;min-width:0;box-shadow:none;margin:0}
.icsi-admin input:focus,.icsi-admin select:focus,.icsi-admin textarea:focus{border-color:var(--ica-gold);outline:2px solid #e2d5bc;outline-offset:0}
.icsi-admin input::placeholder{color:#8b958e}
.icsi-admin select{padding-right:28px}
.icsi-admin .ica-shell{max-width:1510px;margin:0 auto;padding:0 36px 30px}
.icsi-admin .ica-header{height:84px;display:flex;justify-content:space-between;align-items:center;gap:20px;border-bottom:1px solid var(--ica-line)}
.icsi-admin .ica-brand,.icsi-admin .ica-session,.icsi-admin .ica-actions,.icsi-admin .ica-person,.icsi-admin .ica-row-actions,.icsi-admin .ica-pagination{display:flex;align-items:center;gap:10px}
.icsi-admin .ica-brand{gap:13px;min-width:0}
.icsi-admin .ica-brand-mark{display:flex;align-items:center;justify-content:center;background:var(--ica-brand);border:1px solid #3c5047;color:#e8d8b3;letter-spacing:.12em;font-family:Georgia,serif;font-size:17px;font-weight:700;width:58px;height:42px;border-radius:8px;flex:none}
.icsi-admin .ica-brand strong,.icsi-admin .ica-brand small{display:block;line-height:1.35}
.icsi-admin .ica-brand strong{font-size:15px;font-weight:650}
.icsi-admin .ica-brand small{font-size:11px;color:var(--ica-muted);margin-top:3px}
.icsi-admin .ica-connected{display:flex;align-items:center;gap:7px;font-size:12px;font-weight:600;color:#486253;margin-right:6px;white-space:nowrap}
.icsi-admin .ica-connected i{width:8px;height:8px;border-radius:50%;background:#3b9768}
.icsi-admin .ica-btn{min-height:40px;display:inline-flex;align-items:center;justify-content:center;gap:7px;border:1px solid #d9dfda;border-radius:8px;padding:8px 13px;background:white;color:#34443b;font-weight:600;font-size:13px;white-space:nowrap;line-height:1.25;box-shadow:none;transition:background .15s,border-color .15s}
.icsi-admin .ica-btn:not(:disabled):hover{background:#f0f3ef;border-color:#b3c0b7}
.icsi-admin .ica-btn-primary{background:var(--ica-brand);color:#fff;border-color:var(--ica-brand)}
.icsi-admin .ica-btn-primary:not(:disabled):hover{background:var(--ica-brand-dark);border-color:var(--ica-brand-dark)}
.icsi-admin .ica-btn-ghost{background:transparent;border-color:transparent;color:var(--ica-muted)}
.icsi-admin .ica-btn-danger{background:#a4373a;border-color:#a4373a;color:#fff}
.icsi-admin .ica-btn-danger:not(:disabled):hover{background:#862829;border-color:#862829}
.icsi-admin .ica-icon-btn{display:inline-flex;align-items:center;justify-content:center;flex:none;border:1px solid transparent;background:transparent;color:#64726a;border-radius:7px;width:36px;height:36px;padding:0}
.icsi-admin .ica-icon-btn:not(:disabled):hover{background:#edf1ed;border-color:#e0e6e1}
.icsi-admin .ica-danger-text{color:var(--ica-red)}
.icsi-admin .ica-danger-text:not(:disabled):hover{background:#fbe9e8;border-color:#f0c7c5}
.icsi-admin .ica-main{padding-top:30px}
.icsi-admin .ica-page-heading{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;margin-bottom:24px}
.icsi-admin h1{font-size:34px;line-height:1.15;font-weight:650;letter-spacing:-.035em}
.icsi-admin .ica-page-heading p{margin-top:7px;color:var(--ica-muted);font-size:14px}
.icsi-admin .ica-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:24px}
.icsi-admin .ica-metric{display:flex;flex-direction:column;align-items:flex-start;text-align:left;background:var(--ica-surface);border:1px solid var(--ica-line);border-radius:12px;padding:16px 18px 17px;min-width:0;color:var(--ica-ink);box-shadow:0 2px 6px #25342a05}
.icsi-admin .ica-metric:hover{border-color:#aebcb2}
.icsi-admin .ica-metric-selected{border-color:#a78b58;box-shadow:inset 0 -3px 0 #a78b58}
.icsi-admin .ica-metric-top{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;font-size:13px;font-weight:600;color:#59665c}
.icsi-admin .ica-metric-icon{background:#edf1ed;color:#4d6356;width:34px;height:34px;border-radius:9px;display:flex;align-items:center;justify-content:center;flex:none}
.icsi-admin .ica-tone-green{background:#e5f3e9;color:#26744c}.icsi-admin .ica-tone-amber{background:#fff0db;color:#a45e16}.icsi-admin .ica-tone-red{background:#fbe8e8;color:#ab494c}
.icsi-admin .ica-metric strong{font-size:36px;letter-spacing:-.06em;line-height:1.2;font-weight:650;margin:8px 0 4px; font-variant-numeric:tabular-nums}
.icsi-admin .ica-metric small{font-size:11.5px;line-height:1.35;color:var(--ica-muted)}
.icsi-admin .ica-directory{border:1px solid var(--ica-line);border-radius:12px;background:var(--ica-surface);overflow:hidden;box-shadow:0 2px 8px #25342a06}
.icsi-admin .ica-directory-header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:20px 22px 14px}
.icsi-admin .ica-directory-header h2{font-size:20px;font-weight:650;letter-spacing:-.015em;display:flex;align-items:center;gap:8px}
.icsi-admin .ica-directory-header p{font-size:12px;color:var(--ica-muted);margin-top:4px}
.icsi-admin .ica-count{display:inline-flex;align-items:center;justify-content:center;background:#eef1ee;color:#526359;font-size:11px;font-weight:650;padding:2px 8px;border-radius:20px;vertical-align:middle;letter-spacing:0}
.icsi-admin .ica-sort{display:flex;align-items:center;gap:8px;white-space:nowrap}
.icsi-admin .ica-sort label,.icsi-admin .ica-pagination label{font-size:12px;color:var(--ica-muted);font-weight:500}
.icsi-admin .ica-sort select{height:36px;width:auto;font-size:12px}
.icsi-admin .ica-filters{display:flex;gap:9px;align-items:center;padding:0 22px 18px;flex-wrap:wrap}
.icsi-admin .ica-search{display:flex;flex:1 1 260px;align-items:center;gap:9px;padding:0 12px;border:1px solid #d8dfda;border-radius:8px;height:42px;color:#7b897f;min-width:180px}
.icsi-admin .ica-search:focus-within{border-color:var(--ica-gold);outline:2px solid #e2d5bc}
.icsi-admin .ica-search input{padding:0;border:0;background:transparent;outline:0;height:40px;box-shadow:none}
.icsi-admin .ica-search input:focus{outline:none}
.icsi-admin .ica-filter{display:flex;align-items:center;gap:8px;white-space:nowrap;flex:none}
.icsi-admin .ica-filter>span{font-size:11px;color:var(--ica-muted);position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}
.icsi-admin .ica-filter select{width:auto;min-width:130px;font-size:12px;padding-left:10px}
.icsi-admin .ica-table-scroll{overflow-x:auto}
.icsi-admin .ica-table{width:100%;border-collapse:collapse;text-align:left;table-layout:auto;min-width:830px;margin:0;border:0}
.icsi-admin .ica-table thead{background:#f4f6f3}
.icsi-admin .ica-table th{font-weight:650;font-size:11px;letter-spacing:.025em;color:#5c6b60;white-space:nowrap;padding:12px 15px;border-top:1px solid var(--ica-line);border-bottom:1px solid var(--ica-line);text-align:left}
.icsi-admin .ica-table th:first-child,.icsi-admin .ica-table td:first-child{padding-left:22px}
.icsi-admin .ica-table th:last-child,.icsi-admin .ica-table td:last-child{padding-right:22px;text-align:right}
.icsi-admin .ica-table td{padding:13px 15px;border-bottom:1px solid #edf0ec;vertical-align:middle;font-size:13px}
.icsi-admin .ica-table tbody tr:last-child td{border-bottom:0}
.icsi-admin .ica-table tbody tr:hover{background:#fafbf9}
.icsi-admin .ica-avatar{width:38px;height:38px;border-radius:10px;flex:none;background:#e8eee8;color:#4b6552;display:grid;place-items:center;font-size:12px;font-weight:700;letter-spacing:.02em}
.icsi-admin .ica-person-meta{min-width:0;max-width:400px}
.icsi-admin .ica-person-meta strong,.icsi-admin .ica-course-cell strong{display:block;font-size:13.5px;font-weight:650;color:var(--ica-ink);overflow-wrap:anywhere}
.icsi-admin .ica-person-meta span,.icsi-admin .ica-course-cell span,.icsi-admin .ica-expiry>span:last-child{display:block;font-size:11.5px;line-height:1.35;color:var(--ica-muted);margin-top:3px;overflow-wrap:anywhere}
.icsi-admin .ica-module-count{color:#526158;font-variant-numeric:tabular-nums;font-weight:600}
.icsi-admin .ica-expiry{min-width:114px}
.icsi-admin .ica-status{display:inline-flex!important;align-items:center;gap:5px;white-space:nowrap;padding:4px 8px;border-radius:20px;font-size:11px!important;font-weight:650;line-height:1.3!important;background:#edf0ed;color:#5d6b62}
.icsi-admin .ica-status>span{width:6px;height:6px;border-radius:50%;background:currentColor;flex:none}
.icsi-admin .ica-status-active{background:#e6f4e9;color:#237348}.icsi-admin .ica-status-expiring{background:#fff0db;color:#96540e}.icsi-admin .ica-status-expired{background:#fbe8e8;color:#a4373a}
.icsi-admin .ica-row-actions{justify-content:flex-end;gap:4px}
.icsi-admin .ica-row-actions .ica-btn{min-height:34px;padding:7px 10px;font-size:12px}
.icsi-admin .ica-row-actions .ica-icon-btn{width:33px;height:33px}
.icsi-admin .ica-directory-footer{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 22px;border-top:1px solid var(--ica-line);font-size:12px;color:var(--ica-muted)}
.icsi-admin .ica-pagination{gap:7px;white-space:nowrap}
.icsi-admin .ica-pagination select{width:auto;height:34px;padding:4px 22px 4px 8px;font-size:12px}
.icsi-admin .ica-pagination .ica-icon-btn{width:32px;height:32px;border:1px solid var(--ica-line);background:#fff}
.icsi-admin .ica-bottom{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:15px;font-size:11.5px;color:var(--ica-muted);flex-wrap:wrap}
.icsi-admin .ica-bottom>span{display:flex;align-items:center;gap:6px}
.icsi-admin .ica-bottom a{color:#546c5b;text-decoration:underline;text-underline-offset:3px}
.icsi-admin .ica-empty{min-height:270px;padding:40px 20px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px;border-top:1px solid var(--ica-line)}
.icsi-admin .ica-empty h3{font-size:18px;font-weight:650}
.icsi-admin .ica-empty p{color:var(--ica-muted);font-size:13px}
.icsi-admin .ica-empty-icon,.icsi-admin .ica-auth-icon{display:grid;place-items:center;width:58px;height:58px;border-radius:15px;color:#526e5b;background:#eaf0e9;margin-bottom:4px}
.icsi-admin .ica-notice{display:flex;align-items:flex-start;gap:9px;border:1px solid #c9e3d0;background:#edf8ef;color:#276641;border-radius:8px;padding:10px 12px;margin-bottom:14px;font-size:13px;overflow-wrap:anywhere}
.icsi-admin .ica-notice>svg{flex:none;margin-top:2px}
.icsi-admin .ica-notice>span{flex:1;min-width:0}
.icsi-admin .ica-notice .ica-icon-btn{width:25px;height:25px;margin:-3px -4px -3px 0;color:inherit}
.icsi-admin .ica-notice-error{border-color:#f0c8c7;background:#fff0ef;color:#9b3436}
.icsi-admin .ica-auth{padding:70px 14px 90px;display:grid;place-items:center}
.icsi-admin .ica-auth-card{width:100%;max-width:460px;border:1px solid var(--ica-line);padding:33px;border-radius:16px;background:#fff;box-shadow:0 8px 30px #25342a0c}
.icsi-admin .ica-auth-card h1{margin:14px 0 8px;font-size:30px}
.icsi-admin .ica-auth-card>p{color:var(--ica-muted);font-size:14px;margin-bottom:25px}
.icsi-admin .ica-auth-form{display:flex;flex-direction:column;gap:15px}
.icsi-admin .ica-auth-form .ica-btn{height:44px}
.icsi-admin .ica-auth-note{display:flex;align-items:flex-start;gap:7px;margin-top:20px;font-size:11px;color:var(--ica-muted)}
.icsi-admin .ica-auth-note svg{flex:none}
.icsi-admin .ica-dialog{color:var(--ica-ink);background:white;border:1px solid var(--ica-line);padding:0;border-radius:15px;width:min(920px,calc(100vw - 28px));max-width:unset;max-height:calc(100vh - 36px);max-height:calc(100dvh - 36px);box-shadow:0 20px 65px #17251c35;overflow:hidden;position:fixed;inset:0;margin:auto}
.icsi-admin .ica-dialog::backdrop{background:#16241c88;backdrop-filter:blur(2px)}
.icsi-admin .ica-dialog[open]{display:flex;flex-direction:column}
.icsi-admin .ica-dialog-compact{width:min(510px,calc(100vw - 28px))}
.icsi-admin .ica-dialog-header{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:20px 25px;border-bottom:1px solid var(--ica-line);background:#fff;flex:none}
.icsi-admin .ica-dialog-header h2{font-size:23px;font-weight:650;letter-spacing:-.025em;line-height:1.25}
.icsi-admin .ica-dialog-header p{font-size:13px;margin-top:5px;color:var(--ica-muted)}
.icsi-admin .ica-editor-form{display:flex;flex-direction:column;min-height:0;overflow:hidden;flex:1;margin:0}
.icsi-admin .ica-dialog-body{min-height:0;overflow:auto;padding:20px 25px 25px;overscroll-behavior:contain;flex:1}
.icsi-admin .ica-fieldset{min-width:0;border:0;padding:0;margin:0}
.icsi-admin .ica-editor-section+.ica-editor-section{margin-top:23px;padding-top:20px;border-top:1px solid var(--ica-line)}
.icsi-admin .ica-section-heading{display:flex;align-items:flex-start;gap:10px;margin-bottom:16px}
.icsi-admin .ica-section-heading h3{font-size:15px;font-weight:650;line-height:1.4}
.icsi-admin .ica-section-heading p{color:var(--ica-muted);font-size:12px;margin-top:2px;line-height:1.4}
.icsi-admin .ica-section-icon{display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:8px;background:#edf1ed;color:#52705d}
.icsi-admin .ica-form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.icsi-admin .ica-field{display:flex;flex-direction:column;gap:6px;color:#35443b;font-size:12px;font-weight:600;min-width:0;margin:0}
.icsi-admin .ica-field input,.icsi-admin .ica-field select{font-size:13px;font-weight:400}
.icsi-admin .ica-field small,.icsi-admin .ica-help{color:var(--ica-muted);font-size:12px;font-weight:400;line-height:1.5}
.icsi-admin .ica-field-wide{grid-column:1/-1}
.icsi-admin .ica-input-with-action{position:relative;display:block;font-weight:400}
.icsi-admin .ica-input-with-action input{padding-right:42px}
.icsi-admin .ica-input-with-action .ica-icon-btn{position:absolute;right:4px;top:3px}
.icsi-admin .ica-advanced{margin-top:16px;padding:12px;border-radius:8px;background:#f7f8f6;border:1px solid var(--ica-line)}
.icsi-admin .ica-advanced summary{cursor:pointer;color:#4a6250;font-size:12px;font-weight:650}
.icsi-admin .ica-advanced[open] summary{margin-bottom:12px}
.icsi-admin .ica-module-list{padding:0;margin:10px 0 12px}
.icsi-admin .ica-module-labels,.icsi-admin .ica-module-row{display:grid;grid-template-columns:minmax(90px,1fr) minmax(170px,2.6fr) 36px;align-items:center;gap:8px}
.icsi-admin .ica-module-labels{font-size:11px;font-weight:650;color:var(--ica-muted);padding:0 3px 6px}
.icsi-admin .ica-module-row{margin-bottom:7px}
.icsi-admin .ica-module-row input,.icsi-admin .ica-module-row textarea{height:43px;font-size:12px;padding:7px 9px}.icsi-admin .ica-module-row textarea{min-height:43px;resize:vertical;line-height:1.3}
.icsi-admin .ica-access{background:#f7f8f5;border:1px solid #dce4d9;border-radius:11px;padding:17px;margin-top:24px}
.icsi-admin .ica-credential{display:flex;align-items:center;gap:7px;padding:9px 10px;border-radius:8px;border:1px solid #e1e6df;background:#fff;margin-bottom:9px}
.icsi-admin .ica-credential>div{flex:1;min-width:0}
.icsi-admin .ica-credential small,.icsi-admin .ica-credential div>span{display:block;overflow-wrap:anywhere}
.icsi-admin .ica-credential small{font-size:10px;color:#67776a;font-weight:600;margin-bottom:2px}
.icsi-admin .ica-credential div>span{font-size:12px;color:var(--ica-ink);user-select:all}
.icsi-admin .ica-token{font-family:ui-monospace,monospace}
.icsi-admin .ica-access .ica-actions{flex-wrap:wrap;gap:8px;margin-top:14px}
.icsi-admin .ica-credential .ica-btn{min-height:33px;font-size:12px;padding:6px 9px}
.icsi-admin .ica-dialog-footer{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:14px 25px;background:white;border-top:1px solid var(--ica-line);flex:none}
.icsi-admin .ica-revoke-card{display:flex;flex-direction:column;gap:4px;padding:14px;background:#faf7f6;border:1px solid #eddcda;border-radius:9px;margin-bottom:14px;overflow-wrap:anywhere}
.icsi-admin .ica-revoke-card strong{font-size:16px}.icsi-admin .ica-revoke-card span{font-size:12px;color:var(--ica-muted)}
@media(max-width:1100px){.icsi-admin .ica-shell{padding-left:24px;padding-right:24px}.icsi-admin .ica-metric{padding:14px}.icsi-admin .ica-filters{gap:8px}.icsi-admin .ica-filter select{min-width:115px}.icsi-admin .ica-table td,.icsi-admin .ica-table th{padding-left:11px;padding-right:11px}}
@media(max-width:760px){.icsi-admin .ica-shell{padding:0 16px 22px}.icsi-admin .ica-header{height:auto;min-height:76px;padding:12px 0;gap:10px}.icsi-admin .ica-brand small{display:none}.icsi-admin .ica-brand strong{font-size:13px}.icsi-admin .ica-brand-mark{width:48px;height:37px;font-size:15px}.icsi-admin .ica-connected{display:none}.icsi-admin .ica-main{padding-top:22px}.icsi-admin .ica-page-heading{align-items:flex-start;flex-direction:column;gap:15px}.icsi-admin h1{font-size:29px}.icsi-admin .ica-metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-bottom:18px}.icsi-admin .ica-metric strong{font-size:30px}.icsi-admin .ica-metric-top{font-size:12px}.icsi-admin .ica-metric-icon{width:28px;height:28px}.icsi-admin .ica-directory-header{padding:16px 14px 12px;align-items:flex-start;flex-wrap:wrap}.icsi-admin .ica-directory-header h2{font-size:17px}.icsi-admin .ica-filters{padding:0 14px 14px}.icsi-admin .ica-search{flex-basis:100%;min-width:0}.icsi-admin .ica-filter{flex:1 1 115px}.icsi-admin .ica-filter select{width:100%;min-width:0}.icsi-admin .ica-directory-footer{padding:12px 14px;flex-direction:column;align-items:flex-start}.icsi-admin .ica-auth{padding:35px 0 60px}.icsi-admin .ica-auth-card{padding:24px}.icsi-admin .ica-dialog-header,.icsi-admin .ica-dialog-footer{padding:14px 16px}.icsi-admin .ica-dialog-body{padding:16px}.icsi-admin .ica-form-grid{grid-template-columns:1fr;gap:12px}.icsi-admin .ica-dialog-footer{flex-wrap:wrap;justify-content:flex-end}.icsi-admin .ica-dialog-footer>span{margin-right:auto}.icsi-admin .ica-dialog-header h2{font-size:20px}.icsi-admin .ica-module-row,.icsi-admin .ica-module-labels{grid-template-columns:minmax(75px,1fr) minmax(100px,2fr) 32px;gap:5px}.icsi-admin .ica-module-row .ica-icon-btn{width:30px}.icsi-admin .ica-access{padding:12px}.icsi-admin .ica-credential{flex-wrap:wrap}}
@media(max-width:760px){
.icsi-admin .ica-table-scroll{overflow-x:visible}
.icsi-admin .ica-table,.icsi-admin .ica-table tbody{display:block;min-width:0;width:100%}
.icsi-admin .ica-table thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}
.icsi-admin .ica-table tbody tr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:11px 12px;padding:14px;border-top:1px solid var(--ica-line)}
.icsi-admin .ica-table td,.icsi-admin .ica-table td:first-child,.icsi-admin .ica-table td:last-child{padding:0;border:0;text-align:left;min-width:0}
.icsi-admin .ica-table td:first-child{grid-column:1/-1}
.icsi-admin .ica-table td:nth-child(2)::before,.icsi-admin .ica-table td:nth-child(3)::before,.icsi-admin .ica-table td:nth-child(4)::before{display:block;font-size:10.5px;color:var(--ica-muted);font-weight:600;margin-bottom:3px}
.icsi-admin .ica-table td:nth-child(2)::before{content:"Course / language"}.icsi-admin .ica-table td:nth-child(3)::before{content:"Modules"}.icsi-admin .ica-table td:nth-child(4)::before{content:"Access expiry (UTC)"}
.icsi-admin .ica-table td:last-child{align-self:end}.icsi-admin .ica-expiry{min-width:0}.icsi-admin .ica-row-actions{gap:2px}.icsi-admin .ica-row-actions .ica-btn{padding:6px 7px}.icsi-admin .ica-row-actions .ica-icon-btn{width:30px}
.icsi-admin .ica-dialog-footer>.ica-help{flex:1;min-width:120px}
}
.icsi-admin .ica-status-pending{background:#fff0db;color:#96540e}.icsi-admin .ica-status-revoked{background:#fbe8e8;color:#a4373a}
.icsi-admin .ica-onboard-summary{display:flex;gap:9px;align-items:center;flex-wrap:wrap;margin:-6px 0 20px;padding:12px 14px;background:#fff;border:1px solid var(--ica-line);border-radius:10px}
.icsi-admin .ica-onboard-summary>strong{margin-right:5px;font-size:13px}.icsi-admin .ica-onboard-summary .ica-count{background:#e5ebe6}
.icsi-admin .ica-onboarding-lock{display:flex;align-items:flex-start;gap:9px;padding:13px;border:1px solid #d5e0d5;background:#f1f5ef;color:#476354;border-radius:9px;font-size:13px;margin:14px 0 6px}.icsi-admin .ica-onboarding-lock svg{flex:none}
.icsi-admin .ica-workflow-step{padding:19px 0;border-bottom:1px solid var(--ica-line)}.icsi-admin .ica-workflow-step:last-child{border-bottom:0}.icsi-admin .ica-workflow-step .ica-help{margin-bottom:9px}
.icsi-admin .ica-workflow-cta{margin-top:10px}.icsi-admin .ica-workflow-meta{display:grid;grid-template-columns:1fr 1fr;gap:7px;font-size:12px;color:var(--ica-muted);overflow-wrap:anywhere}
.icsi-admin .ica-workflow-label{font-weight:600;color:#59775e!important}.icsi-admin .ica-archive{margin-top:14px;background:#f6f7f4;border:1px solid var(--ica-line);padding:17px;border-radius:9px;font-size:13px}.icsi-admin .ica-archive p,.icsi-admin .ica-archive li{margin:9px 0;line-height:1.6}
.icsi-admin .ica-row-actions{flex-wrap:wrap}
@media(max-width:760px){.icsi-admin .ica-table td:last-child{grid-column:1/-1}.icsi-admin .ica-row-actions{justify-content:flex-start}.icsi-admin .ica-workflow-meta{grid-template-columns:1fr}.icsi-admin .ica-onboard-summary>strong{width:100%}.icsi-admin .ica-onboard-summary .ica-btn{min-height:36px;font-size:12px}}
@media(prefers-reduced-motion:reduce){.icsi-admin *{transition:none!important}}
`;
