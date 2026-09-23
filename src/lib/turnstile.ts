/**
 * Server-side verification for Cloudflare Turnstile (the CAPTCHA on /register).
 * Chosen over reCAPTCHA deliberately: no Google tracking script, free, and fits the
 * privacy/GDPR posture already built into this app.
 *
 * Get real keys from https://dash.cloudflare.com/?to=/:account/turnstile — the site key
 * is public (goes in the widget), the secret key stays server-only.
 */
export async function verifyTurnstileToken(token: string | null, ip: string | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;

  if (!secret) {
    // Dev-only fallback so local work isn't blocked before real keys exist. This is
    // intentionally loud rather than silently insecure — anyone reading server logs
    // will see registrations are going through with no bot check at all.
    console.warn("[turnstile] TURNSTILE_SECRET_KEY not set — skipping captcha verification (dev only).");
    return true;
  }

  if (!token) return false;

  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      secret,
      response: token,
      ...(ip ? { remoteip: ip } : {}),
    }),
  });

  if (!res.ok) return false;
  const data = (await res.json()) as { success: boolean };
  return data.success === true;
}
