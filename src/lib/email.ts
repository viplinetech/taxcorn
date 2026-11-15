import { COMPANY, registeredOfficeOneLine } from "@/lib/company-info";

const FROM_ADDRESS = `${COMPANY.tradingName} <${process.env.RESEND_FROM_EMAIL || "noreply@taxcorn.co.uk"}>`;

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
      from: FROM_ADDRESS,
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

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://taxcorn.co.uk";

// Brand colours lifted from src/app/globals.css so transactional email matches
// the app rather than looking like a generic system notice.
const NAVY = "#0b0c0c";
const TEAL = "#007a87";
const CTA = "#e76f51";

// The dark-background variant of the uploaded logo (white "Tax" + teal "Corn"),
// same asset src/components/shared/logo.tsx uses for dark panels. The alt text
// is the fallback for clients that block remote images by default.
const LOGO_URL = `${SITE_URL}/api/branding/logo/dark-1790214373749.png`;

// Table-based layout with inlined styles, since email clients (Outlook desktop
// especially) don't support flexbox/grid or external/embedded stylesheets
// reliably.
export function renderEmailLayout(params: {
  previewText: string;
  heading: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
}): string {
  const { previewText, heading, bodyHtml, ctaLabel, ctaUrl } = params;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${COMPANY.tradingName}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f5f3;font-family:Georgia,'Times New Roman',serif;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${previewText}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f5f3;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(11,12,12,0.08);">
          <tr>
            <td style="background-color:${NAVY};padding:26px 32px;border-top:3px solid ${TEAL};">
              <img src="${LOGO_URL}" alt="TaxCorn" height="30" style="height:30px;width:auto;display:block;border:0;" />
            </td>
          </tr>
          <tr>
            <td style="padding:40px 32px 32px 32px;font-family:Arial,Helvetica,sans-serif;color:${NAVY};">
              <h1 style="margin:0 0 18px 0;font-family:Georgia,'Times New Roman',serif;font-size:22px;line-height:1.3;color:${NAVY};">${heading}</h1>
              <div style="font-size:15px;line-height:1.65;color:#3a3d3d;">${bodyHtml}</div>
              ${
                ctaLabel && ctaUrl
                  ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 4px 0;">
                      <tr>
                        <td style="border-radius:999px;background-color:${CTA};">
                          <a href="${ctaUrl}" style="display:inline-block;padding:14px 32px;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:999px;white-space:nowrap;">${ctaLabel}</a>
                        </td>
                      </tr>
                    </table>`
                  : ""
              }
            </td>
          </tr>
          <tr>
            <td style="padding:0 32px;">
              <div style="border-top:1px solid #e8e6e0;"></div>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px 28px 32px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#8a8d8d;">
              <p style="margin:0 0 6px 0;">
                ${COMPANY.tradingName} is operated by ${COMPANY.legalName} (company no. ${COMPANY.companyNumber}), ${registeredOfficeOneLine}.
              </p>
              <p style="margin:0;">
                <a href="${SITE_URL}" style="color:${TEAL};text-decoration:none;">${SITE_URL.replace(/^https?:\/\//, "")}</a>
                &nbsp;&middot;&nbsp;
                <a href="${SITE_URL}/privacy" style="color:${TEAL};text-decoration:none;">Privacy Policy</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
