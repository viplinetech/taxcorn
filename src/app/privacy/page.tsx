import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY, registeredOfficeOneLine } from "@/lib/company-info";
import { getSiteSettings } from "@/lib/site-settings";
import { LegalPage, LegalSection } from "@/components/shared/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy | TaxCorn",
  description: "How TaxCorn collects, uses, stores and protects your personal and tax information under UK GDPR.",
};

export default async function PrivacyPage() {
  const { supportEmail } = await getSiteSettings();

  return (
    <LegalPage
      title="Privacy Policy"
      intro={`This policy explains what personal data ${COMPANY.tradingName} collects, why, how long we keep it and what rights you have. It applies to taxcorn.co.uk and the ${COMPANY.tradingName} service.`}
    >
      <LegalSection title="1. Who we are">
        <p>
          {COMPANY.tradingName} is operated by {COMPANY.legalName}, a company registered in {COMPANY.jurisdiction}
          {" "}(company number {COMPANY.companyNumber}). Our registered office is {registeredOfficeOneLine}. We are the
          data controller for the personal data described in this policy.
        </p>
        <p>
          For any privacy question or request, contact us at <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
        </p>
      </LegalSection>

      <LegalSection title="2. What we collect">
        <ul>
          <li><strong>Account details:</strong> name, email address, telephone number (optional), password (stored only as a one-way hash) and profile photo (optional).</li>
          <li><strong>Business and tax details you give us:</strong> business name and type, UTR, VAT number, company number, business address, and the figures, accounts and tax computations you enter or upload for a filing.</li>
          <li><strong>HMRC connection data:</strong> when you connect to HMRC through its official sign-in, we receive access and refresh tokens and your Government Gateway user ID. Tokens are stored encrypted.</li>
          <li><strong>Companies House data:</strong> when you search for a company, we read its public record (name, registered office, accounting dates, officers) to pre-fill your form.</li>
          <li><strong>Messages:</strong> the name, email, subject and message you send through our contact form, and the questions you ask the help assistant.</li>
          <li><strong>Technical data:</strong> IP address, browser details and an audit log of important actions on your account (for example sign-ins and submissions), used for security and fraud prevention.</li>
        </ul>
        <p>
          We do not store your Government Gateway password. If you file a Corporation Tax return using Government
          Gateway credentials, they are used for that single submission and are not saved.
        </p>
      </LegalSection>

      <LegalSection title="3. Why we use it, and our legal basis">
        <ul>
          <li><strong>To provide the service you asked for</strong> (prepare, review and submit your filings, connect to HMRC and Companies House). Basis: performance of a contract.</li>
          <li><strong>To keep the service secure and prevent fraud and abuse</strong> (audit logs, rate limiting, bot checks). Basis: legitimate interests.</li>
          <li><strong>To meet legal obligations</strong> (for example accounting and tax record keeping). Basis: legal obligation.</li>
          <li><strong>To answer your questions and support requests.</strong> Basis: legitimate interests, or contract where you are a customer.</li>
          <li><strong>To send you our newsletter,</strong> only if you subscribe. Basis: consent, which you can withdraw at any time.</li>
        </ul>
        <p>We do not sell your personal data and we do not use it for advertising.</p>
      </LegalSection>

      <LegalSection title="4. Who we share it with">
        <p>We share data only where needed to run the service:</p>
        <ul>
          <li><strong>HMRC</strong> and <strong>Companies House</strong>, when you instruct us to file or look up information on your behalf.</li>
          <li><strong>Our hosting provider</strong>, which runs our servers and database.</li>
          <li><strong>Cloudflare,</strong> which provides DNS, network security, bot protection (Turnstile) and email forwarding.</li>
          <li><strong>Resend,</strong> which delivers service and contact-form emails.</li>
          <li><strong>Google (Gemini),</strong> which powers the help assistant. Do not enter personal or tax details into that assistant; questions are sent to Google to generate an answer.</li>
          <li><strong>Professional advisers and authorities,</strong> where the law requires it or to protect our legal rights.</li>
        </ul>
        <p>
          Some of these providers process data outside the UK. Where they do, we rely on UK-approved safeguards such
          as the UK International Data Transfer Addendum or an adequacy decision.
        </p>
      </LegalSection>

      <LegalSection title="5. How long we keep it">
        <ul>
          <li>Account and filing records: while your account is open, and afterwards for as long as the law requires us to keep financial records (generally up to six years), then deleted or anonymised.</li>
          <li>Contact-form messages and support tickets: for as long as needed to deal with your request and any follow-up, normally no longer than two years.</li>
          <li>Audit logs: archived entries are permanently deleted 30 days after archiving.</li>
        </ul>
      </LegalSection>

      <LegalSection id="gdpr" title="6. Your rights (UK GDPR)">
        <p>You have the right to:</p>
        <ul>
          <li>be informed about how we use your data (this policy);</li>
          <li>access a copy of your personal data;</li>
          <li>have inaccurate data corrected;</li>
          <li>have your data erased, where we have no legal reason to keep it;</li>
          <li>restrict or object to certain uses of your data;</li>
          <li>receive your data in a portable format;</li>
          <li>withdraw consent at any time, where we rely on consent.</li>
        </ul>
        <p>
          To use any of these rights, email <a href={`mailto:${supportEmail}`}>{supportEmail}</a>. We aim to respond
          within one month. We may need to confirm your identity first.
        </p>
        <p>
          If you are unhappy with how we handle your data, you can complain to the Information Commissioner&apos;s
          Office at <a href="https://ico.org.uk/make-a-complaint/" rel="noopener noreferrer" target="_blank">ico.org.uk</a>.
          We would appreciate the chance to put things right first.
        </p>
      </LegalSection>

      <LegalSection title="7. How we protect it">
        <p>
          We use HTTPS, encrypted storage for HMRC tokens, hashed passwords, role-based access controls, rate limiting,
          bot protection and audit logging. See our <Link href="/security">Security page</Link> for detail. No system
          is perfectly secure, and we will notify you and the ICO where the law requires if a breach affects you.
        </p>
      </LegalSection>

      <LegalSection title="8. Cookies">
        <p>
          We use only the cookies needed to run the site. See our <Link href="/cookies">Cookie Policy</Link>.
        </p>
      </LegalSection>

      <LegalSection title="9. Changes to this policy">
        <p>
          We may update this policy. The date at the top shows when it last changed, and we will tell you about
          material changes.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
