// lib/portalStore.js
// Server-only storage for existing device, opened-module and certificate records.
// Requires @vercel/blob >= 3 with private consistent reads and conditional writes.
import crypto from "crypto";
import { put, get, BlobPreconditionFailedError } from "@vercel/blob";

const STORE_PREFIX = "portal-store";
const MAX_ATTEMPTS = 6;

function storageOptions() {
  // Choose the store explicitly so a new candidate database or a public
  // default store cannot silently replace the existing progress history.
  const token = String(process.env.PORTAL_PROGRESS_BLOB_TOKEN || "").trim();
  if (!token) throw new Error("Missing PORTAL_PROGRESS_BLOB_TOKEN");
  return { access: "private", token };
}

function keyFor(type, id) {
  if (!["devices", "progress", "cert"].includes(type)) {
    throw new Error("Invalid record type");
  }
  // Preserve legacy pathnames, including ordinary slash-delimited IDs.
  // Reject ambiguous URL characters, traversal and empty segments.
  if (typeof id !== "string" && !(typeof id === "number" && Number.isFinite(id))) {
    throw new Error("Invalid record ID");
  }
  const value = String(id);
  if (!value.trim() || value.length > 512 || /[\\?#%\x00-\x1f\x7f]/.test(value) ||
      value.split("/").some(part => !part.trim() || part === "." || part === "..")) {
    throw new Error("Invalid record ID");
  }
  return `${STORE_PREFIX}/${type}/${value}.json`;
}

function isObject(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

async function readVersion(pathname, options) {
  // The SDK provides the authenticated stream directly. No public URL
  // fetch, no cached reads. Only an actual absent record is treated as new.
  const result = await get(pathname, { ...options, useCache: false });
  if (result === null) return null;
  if (result?.statusCode !== 200 || !result.stream || !result.blob?.etag) {
    throw new Error("Portal record could not be read");
  }
  const data = await new Response(result.stream).json();
  return { data, etag: result.blob.etag };
}

function isConflict(error) {
  return error instanceof BlobPreconditionFailedError ||
    error?.name === "BlobPreconditionFailedError";
}

async function mutateRecord(type, id, fallback, mutator) {
  const pathname = keyFor(type, id);
  const options = storageOptions();

  // A conditional read/modify/write preserves concurrent module opens
  // and prevents two simultaneous device registrations bypassing the cap.
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const previous = await readVersion(pathname, options);
    const outcome = mutator(previous ? previous.data : fallback);
    if (outcome.changed === false) return outcome.result;

    const body = JSON.stringify(outcome.data, null, 2);
    if (typeof body !== "string") throw new Error("Invalid portal record");

    try {
      await put(pathname, body, {
        ...options,
        addRandomSuffix: false,
        contentType: "application/json",
        cacheControlMaxAge: 60,
        // Create only when absent; update only the version just read.
        ...(previous
          ? { allowOverwrite: true, ifMatch: previous.etag }
          : { allowOverwrite: false }),
      });
      return outcome.result;
    } catch (error) {
      if (previous) {
        if (!isConflict(error)) throw error;
      } else {
        // A concurrent first write may appear as a generic SDK error.
        // Retry only if a fresh read confirms a record now exists.
        // Other failures propagate rather than resetting history.
        const appeared = await readVersion(pathname, options);
        if (!appeared) throw error;
      }
      if (attempt === MAX_ATTEMPTS - 1) {
        throw new Error("Concurrent portal update. Please retry.");
      }
      await new Promise(resolve => setTimeout(resolve, 30 * (attempt + 1) + Math.random() * 40));
    }
  }
}

async function readRecord(type, id, fallback) {
  const record = await readVersion(keyFor(type, id), storageOptions());
  return record ? record.data : fallback;
}

function checkedDevices(record) {
  if (!isObject(record) || !Array.isArray(record.devices) ||
      record.devices.some(value => typeof value !== "string" || !value)) {
    throw new Error("Invalid device record");
  }
  return record.devices;
}

function checkedOpened(record) {
  if (!isObject(record) || !isObject(record.opened) ||
      Object.values(record.opened).some(value => typeof value !== "string")) {
    throw new Error("Invalid progress record");
  }
  return record.opened;
}

function segment(value) {
  if (typeof value !== "string") throw new Error("Invalid module parameter");
  // Preserve the original API's key format and case. The track endpoint
  // supplies canonical lower-case slugs, validated against live entitlements.
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(value)) throw new Error("Invalid module parameter");
  return value;
}

// ---- Devices (existing hash and return contract preserved) ----
export function hashDevice({ ua, lang, ip }) {
  const s = `${ua || ""}::${lang || ""}::${ip || ""}`;
  return crypto.createHash("sha256").update(s).digest("hex");
}

export async function getDevices(candidateId) {
  return checkedDevices(await readRecord("devices", candidateId, { devices: [] }));
}

export async function addDevice(candidateId, deviceHash, maxDevices = 2) {
  if (typeof deviceHash !== "string" || !deviceHash || deviceHash.length > 512 ||
      !Number.isSafeInteger(maxDevices) || maxDevices < 1) {
    throw new Error("Invalid device registration");
  }
  return mutateRecord("devices", candidateId, { devices: [] }, current => {
    const devices = checkedDevices(current);
    if (devices.includes(deviceHash)) {
      return { changed: false, result: { ok: true, devices } };
    }
    if (devices.length >= maxDevices) {
      return { changed: false, result: { ok: false, reason: "device_limit" } };
    }
    const next = [...devices, deviceHash];
    return { data: { ...current, devices: next }, result: { ok: true, devices: next } };
  });
}

// ---- Module activity (NOT assessment completion) ----
export async function markOpened(candidateId, course, moduleSlug) {
  const k = `${segment(course)}:${segment(moduleSlug)}`;
  return mutateRecord("progress", candidateId, { opened: {} }, current => {
    const opened = checkedOpened(current);
    return {
      data: { ...current, opened: { ...opened, [k]: new Date().toISOString() } },
      result: { ok: true },
    };
  });
}

export async function getProgress(candidateId) {
  return checkedOpened(await readRecord("progress", candidateId, { opened: {} }));
}

// ---- Certificates (existing save/get semantics, no automatic issuance) ----
export async function saveCertificate(certId, payload) {
  // Preserve the prior JSON payload shape and intentional save/replace API.
  // Certificate issuance and caller authorization are separate responsibilities.
  await mutateRecord("cert", certId, null, () => ({ data: payload }));
}

export async function getCertificate(certId) {
  return readRecord("cert", certId, null);
}
