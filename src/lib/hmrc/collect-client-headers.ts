"use client";

/**
 * Collects the Gov-Client-* fraud prevention header values in the browser, where the
 * device/browser data actually lives. Call `getClientHeaders()` immediately before any
 * fetch() that will reach an HMRC-backed API route, and spread the result into that
 * request's headers. Never cache the IP/timestamp pair across requests — HMRC's spec
 * requires it fresh per call.
 */

const DEVICE_ID_STORAGE_KEY = "taxcorn_gov_client_device_id";

function getOrCreateDeviceId(): string {
  try {
    const existing = window.localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing) return existing;
    const id = crypto.randomUUID();
    window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, id);
    return id;
  } catch {
    // Private browsing / storage blocked: fall back to a session-only id.
    return crypto.randomUUID();
  }
}

function getTimezoneOffset(): string {
  const offsetMinutes = -new Date().getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const abs = Math.abs(offsetMinutes);
  const hh = String(Math.floor(abs / 60)).padStart(2, "0");
  const mm = String(abs % 60).padStart(2, "0");
  return `UTC${sign}${hh}:${mm}`;
}

async function getPublicIp(): Promise<{ ip: string; port: string }> {
  // The browser cannot read its own public IP/port directly; TaxCorn's own
  // /api/hmrc/client-ip endpoint echoes back what it saw on the connection.
  try {
    const res = await fetch("/api/hmrc/client-ip", { cache: "no-store" });
    if (!res.ok) throw new Error("client-ip lookup failed");
    return await res.json();
  } catch {
    return { ip: "0.0.0.0", port: "0" };
  }
}

export interface GovClientHeaderOptions {
  /** Multi-factor auth status for the current session, if known. */
  multiFactor?: { type: string; timestamp: string; "unique-reference": string }[];
  /** Identifiers for the signed-in TaxCorn user, e.g. { os: userId }. */
  userIds?: Record<string, string>;
}

export async function getClientHeaders(options: GovClientHeaderOptions = {}): Promise<Record<string, string>> {
  const { ip, port } = await getPublicIp();
  const now = new Date().toISOString().replace(/(\.\d{3})\d*Z$/, "$1Z");

  const screens = [
    {
      width: String(window.screen.width),
      height: String(window.screen.height),
      "scaling-factor": String(window.devicePixelRatio ?? 1),
      "colour-depth": String(window.screen.colorDepth),
    },
  ];

  return {
    "Gov-Client-Connection-Method": "WEB_APP_VIA_SERVER",
    "Gov-Client-Browser-JS-User-Agent": navigator.userAgent,
    "Gov-Client-Device-ID": getOrCreateDeviceId(),
    "Gov-Client-Multi-Factor": encodeGovKeyValue(options.multiFactor ?? []),
    "Gov-Client-Public-IP": ip,
    "Gov-Client-Public-IP-Timestamp": now,
    "Gov-Client-Public-Port": port,
    "Gov-Client-Screens": encodeGovKeyValue(screens),
    "Gov-Client-Timezone": getTimezoneOffset(),
    "Gov-Client-User-IDs": encodeGovKeyValue([options.userIds ?? {}]),
    "Gov-Client-Window-Size": encodeGovKeyValue([
      { width: String(window.innerWidth), height: String(window.innerHeight) },
    ]),
  };
}

/** HMRC's key-value header format: comma-separated `key=value` pairs per entry, entries separated by commas. */
function encodeGovKeyValue(entries: Record<string, string>[]): string {
  return entries
    .map((entry) =>
      Object.entries(entry)
        .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
        .join("&")
    )
    .join(",");
}
