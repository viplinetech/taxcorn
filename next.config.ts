import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Standard security headers for a financial application submitting to HMRC.
// None of these existed before — Next.js does not set them by default.
const securityHeaders = [
  // Forces HTTPS for a full year, including subdomains, once the browser has seen it once.
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" },
  // Blocks this site from being framed by another origin (clickjacking protection).
  { key: "X-Frame-Options", value: "DENY" },
  // Stops browsers guessing content types away from what the server declared.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Never leak the full referring URL (which can contain tax reference numbers in query strings) to third parties.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Disables powerful browser APIs this app has no legitimate use for.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(self)" },
  // Legacy XSS filter header; kept for older browsers even though modern ones ignore it in favour of CSP.
  { key: "X-XSS-Protection", value: "1; mode=block" },
  { key: "Content-Security-Policy", value: contentSecurityPolicy() },
];

// Next.js injects inline scripts for hydration, so script-src needs 'unsafe-inline' unless a
// per-request nonce is wired through. The policy still blocks third-party scripts (only
// Cloudflare Turnstile is allowed), framing, plugins, base-tag hijacking and form posts to
// other origins. 'unsafe-eval' is added only in development for React's debugging tools.
function contentSecurityPolicy(): string {
  const dev = process.env.NODE_ENV !== "production";
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""} https://challenges.cloudflare.com`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src 'self' https://challenges.cloudflare.com${dev ? " ws: http:" : ""}`,
    "frame-src https://challenges.cloudflare.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(dev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        // Third layer on top of robots.txt and the page-level noindex metadata:
        // an HTTP header a crawler can't miss even if it ignores the other two.
        source: "/taxcornbackoffice/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, nosnippet, noarchive" }],
      },
      {
        source: "/dashboard/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
