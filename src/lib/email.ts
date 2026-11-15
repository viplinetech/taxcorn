// Thin wrapper around Resend so callers don't each re-check RESEND_API_KEY and
// re-import the SDK. Failing silently matches /api/contact's existing pattern -
// email delivery is a bonus on top of data that's already safely stored, except
// where a caller genuinely needs to know delivery failed (e.g. password reset).
export async function sendEmail(params: { to: string; subject: string; html: string; text?: string }): Promise<boolean> {
  if (!process.env.RESEND_API_KEY) return false;
  try {
    const { Resend } = await import("resend");
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "noreply@taxcorn.co.uk",
      to: params.to,
      subject: params.subject,
      html: params.html,
      text: params.text,
    });
    return true;
  } catch {
    return false;
  }
}
