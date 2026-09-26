/**
 * HMRC Fraud Prevention Headers - "Web application via server" connection method.
 * Spec: https://developer.service.hmrc.gov.uk/guides/fraud-prevention/connection-method/web-app-via-server/
 *
 * All 16 headers below are mandatory. HMRC's conformance test suite rejects requests
 * missing any of them, and production traffic without valid headers can be throttled
 * or have the vendor's software recognition revoked.
 *
 * The Gov-Client-* headers describe the END USER'S device/browser and must be collected
 * client-side (see collect-client-headers.ts) then sent to this server on every request
 * that will call an HMRC API. The Gov-Vendor-* headers describe TaxCorn's own server
 * and are added here.
 */

export const REQUIRED_GOV_CLIENT_HEADERS = [
  "Gov-Client-Connection-Method",
  "Gov-Client-Browser-JS-User-Agent",
  "Gov-Client-Device-ID",
  "Gov-Client-Multi-Factor",
  "Gov-Client-Public-IP",
  "Gov-Client-Public-IP-Timestamp",
  "Gov-Client-Public-Port",
  "Gov-Client-Screens",
  "Gov-Client-Timezone",
  "Gov-Client-User-IDs",
  "Gov-Client-Window-Size",
] as const;

export type ClientHeaders = Record<(typeof REQUIRED_GOV_CLIENT_HEADERS)[number], string>;

/** Thrown when a request reaches the HMRC API client without a complete header set. */
export class MissingFraudPreventionHeadersError extends Error {
  constructor(public readonly missing: string[]) {
    super(`Missing required Gov-Client-* headers: ${missing.join(", ")}`);
    this.name = "MissingFraudPreventionHeadersError";
  }
}

/** Validates that every mandatory Gov-Client-* header was supplied by the browser. */
export function assertClientHeadersComplete(headers: Headers): ClientHeaders {
  const missing: string[] = [];
  const result = {} as ClientHeaders;

  for (const name of REQUIRED_GOV_CLIENT_HEADERS) {
    const value = headers.get(name);
    if (!value) {
      missing.push(name);
    } else {
      result[name] = value;
    }
  }

  if (missing.length > 0) {
    throw new MissingFraudPreventionHeadersError(missing);
  }
  return result;
}

/**
 * Builds the Gov-Vendor-* headers TaxCorn's server is responsible for.
 * These describe our own infrastructure, not the end user's device.
 */
export function buildVendorHeaders(request: Request): Record<string, string> {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const serverPublicIp = process.env.HMRC_VENDOR_PUBLIC_IP ?? forwardedFor?.split(",")[0]?.trim() ?? "0.0.0.0";

  return {
    "Gov-Vendor-Version": `taxcorn-web=${process.env.NEXT_PUBLIC_APP_VERSION ?? "0.1.0"}`,
    "Gov-Vendor-Product-Name": encodeURIComponent("TaxCorn"),
    "Gov-Vendor-Public-IP": serverPublicIp,
    // TaxCorn terminates TLS itself with no intermediate proxy hop by default.
    // If a CDN/load balancer sits in front in production, list each hop here per spec.
    "Gov-Vendor-Forwarded": `by=${serverPublicIp}&for=${serverPublicIp}`,
    // Populate once TaxCorn holds Companies House / third-party licensed software
    // registration numbers, per the fraud-prevention spec's licensing section.
    "Gov-Vendor-License-IDs": "",
  };
}

/** Combines validated client headers with server-built vendor headers for one HMRC API call. */
export function buildHmrcRequestHeaders(request: Request): Record<string, string> {
  const clientHeaders = assertClientHeadersComplete(request.headers);
  const vendorHeaders = buildVendorHeaders(request);
  return { ...clientHeaders, ...vendorHeaders };
}
