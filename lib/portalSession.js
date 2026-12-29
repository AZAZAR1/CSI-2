// lib/portalSession.js
// Compatible with existing ICSI HS256 cookies and portal_session cookie name.
import crypto from "crypto";

const COOKIE_NAME = "portal_session";
const SESSION_MAX_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_COOKIE_LENGTH = 8192;
const BASE64URL = /^[A-Za-z0-9_-]+$/;

function getSecret() {
  const secret = process.env.PORTAL_SESSION_SECRET || "";
  if (!secret) throw new Error("Missing PORTAL_SESSION_SECRET");
  return secret;
}

function b64urlEncode(input) {
  return Buffer.from(input).toString("base64url");
}

function b64urlDecode(input) {
  return Buffer.from(input, "base64url").toString("utf8");
}

function expiryTime(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return NaN;
  if (typeof payload.token !== "string" || !payload.token.trim() || payload.token.length > 1024) return NaN;
  if (typeof payload.expiresAt !== "string" || !payload.expiresAt.trim()) return NaN;
  if (payload.candidateId != null && typeof payload.candidateId !== "string") return NaN;
  if (payload.course != null && typeof payload.course !== "string") return NaN;
  return Date.parse(payload.expiresAt);
}

export function getSessionCookieName() {
  return COOKIE_NAME;
}

// Enforce the seven-day ceiling in the signed payload itself, even if a
// caller supplies the much later course expiry. Never extend a shorter expiry.
export function signSession(payload) {
  const now = Date.now();
  const expiry = expiryTime(payload);
  if (!Number.isFinite(expiry) || expiry <= now) throw new Error("Invalid session expiry or claims");

  const claims = {
    ...payload,
    expiresAt: new Date(Math.min(expiry, now + SESSION_MAX_MS)).toISOString(),
  };
  const h = b64urlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const p = b64urlEncode(JSON.stringify(claims));
  const data = h + "." + p;
  const sig = crypto.createHmac("sha256", getSecret()).update(data).digest("base64url");
  const signed = data + "." + sig;
  if (signed.length > MAX_COOKIE_LENGTH) throw new Error("Session exceeds size limit");
  return signed;
}

export function verifySession(token) {
  if (typeof token !== "string" || !token || token.length > MAX_COOKIE_LENGTH) return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [h, p, sig] = parts;
  if (!BASE64URL.test(h) || !BASE64URL.test(p) || !BASE64URL.test(sig) || sig.length !== 43) return null;

  // Verify authenticity before interpreting claims.
  const expected = crypto.createHmac("sha256", getSecret())
    .update(h + "." + p)
    .digest("base64url");
  const a = Buffer.from(sig, "ascii");
  const b = Buffer.from(expected, "ascii");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const header = JSON.parse(b64urlDecode(h));
    if (!header || header.alg !== "HS256" || header.typ !== "JWT") return null;
    const payload = JSON.parse(b64urlDecode(p));
    const expiry = expiryTime(payload);
    if (!Number.isFinite(expiry) || expiry <= Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}
