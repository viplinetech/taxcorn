import type { Metadata } from "next";
import Link from "next/link";
import { getSiteSettings } from "@/lib/site-settings";
import { LegalPage, LegalSection, LegalReviewNotice } from "@/components/shared/legal-page";

export const metadata: Metadata = {
  title: "Security | TaxCorn",
  description: "How TaxCorn protects your tax data and how to report a security concern.",
};

export default async function SecurityPage() {
  const { supportEmail } = await getSiteSettings();

  return (
    <LegalPage
      title="Security"
      intro="Tax data is sensitive. This page describes the protections we have in place today, in plain terms."
    >
      <LegalSection title="Your HMRC access">
        <ul>
          <li>You connect to HMRC through HMRC&apos;s own sign-in, so we never see your Government Gateway password for VAT and Income Tax connections.</li>
          <li>The access and refresh tokens HMRC issues are stored encrypted, and you can disconnect at any time.</li>
          <li>For Corporation Tax filings that need Government Gateway credentials, they are used for that one submission and are not stored.</li>
          <li>Corporation Tax submissions carry the integrity mark (IRmark) HMRC requires, so tampering in transit can be detected.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Protecting your account">
        <ul>
          <li>Passwords are stored only as one-way hashes.</li>
          <li>Registration is protected by a privacy-friendly bot check (Cloudflare Turnstile).</li>
          <li>Sign-in, contact and lookup endpoints are rate limited to slow down automated abuse.</li>
          <li>Signed-in areas are enforced on the server before any page loads. Staff tools are restricted to staff roles, and customers cannot reach them.</li>
          <li>Important actions on your account are recorded in an audit log.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Protecting the platform">
        <ul>
          <li>All traffic uses HTTPS, with HSTS so browsers insist on it.</li>
          <li>Security headers block framing (clickjacking), content-type sniffing and leaking of referrer details, and restrict browser features we do not use.</li>
          <li>Staff and admin pages are kept out of search engines.</li>
          <li>We keep our framework and dependencies up to date and review known vulnerabilities.</li>
          <li>Uploaded files are validated for size and structure before use.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Data handling">
        <p>
          We collect only what we need to provide the service, we do not sell it, and we keep it only as long as
          needed. Full detail is in the <Link href="/privacy">Privacy Policy</Link>.
        </p>
      </LegalSection>

      <LegalSection title="What you can do">
        <ul>
          <li>Use a strong, unique password for your TaxCorn account.</li>
          <li>Be wary of emails asking for your passwords. We will never ask for your Government Gateway password by email.</li>
          <li>Disconnect HMRC access if you stop using the service.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Report a security concern">
        <p>
          If you believe you have found a vulnerability or suspect your account has been misused, email{" "}
          <a href={`mailto:${supportEmail}`}>{supportEmail}</a> with the details. Please give us reasonable time to
          fix an issue before sharing it publicly, and do not access or change other people&apos;s data while
          testing. We will acknowledge reports promptly.
        </p>
      </LegalSection>

      <LegalReviewNotice />
    </LegalPage>
  );
}
