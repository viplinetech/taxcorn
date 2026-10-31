import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY, registeredOfficeOneLine } from "@/lib/company-info";
import { getSiteSettings } from "@/lib/site-settings";
import { LegalPage, LegalSection } from "@/components/shared/legal-page";

export const metadata: Metadata = {
  title: "Terms of Service | TaxCorn",
  description: "The terms that apply when you use the TaxCorn tax filing service.",
};

export default async function TermsPage() {
  const { supportEmail } = await getSiteSettings();

  return (
    <LegalPage
      title="Terms of Service"
      intro={`These terms apply when you use ${COMPANY.tradingName}, operated by ${COMPANY.legalName}. By creating an account you agree to them. Please read them with our Privacy Policy.`}
    >
      <LegalSection title="1. Who we are">
        <p>
          {COMPANY.tradingName} is a service of {COMPANY.legalName}, registered in {COMPANY.jurisdiction} (company
          number {COMPANY.companyNumber}), registered office {registeredOfficeOneLine}. Contact:{" "}
          <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
        </p>
      </LegalSection>

      <LegalSection title="2. What the service does">
        <p>
          {COMPANY.tradingName} is software that helps you prepare and send tax filings to HMRC and, where offered,
          Companies House. We are not a firm of accountants, we do not give tax, legal or financial advice, and we
          are not HMRC or Companies House. Using the service does not create an adviser relationship.
        </p>
      </LegalSection>

      <LegalSection title="3. Your account">
        <ul>
          <li>You must be at least 18 and have authority to file for the business or person you enter.</li>
          <li>Give accurate information and keep it up to date.</li>
          <li>Keep your password and any HMRC credentials secure. You are responsible for activity on your account, and you must tell us promptly if you think it has been misused.</li>
        </ul>
      </LegalSection>

      <LegalSection title="4. Your responsibility for what you file">
        <ul>
          <li>You are legally responsible for the accuracy and completeness of every return you submit, and for filing and paying on time.</li>
          <li>Calculations and prompts in the service are aids. Check them before you submit.</li>
          <li>For Corporation Tax, the accounts and tax computation attached to a return must be properly prepared (for example by your accountant) in the format HMRC requires. We validate files only for basic structure and do not check their accounting content.</li>
          <li>Some situations are not supported yet (for example group relief or R&amp;D claims in the Corporation Tax return). Where we do not support a case, the service will say so, and you should file through another route.</li>
          <li>A submission is only accepted once HMRC confirms it. We show you the status HMRC reports, and a saved draft is not a filing.</li>
        </ul>
      </LegalSection>

      <LegalSection title="5. Connecting to HMRC and Companies House">
        <p>
          You authorise us to send the information you give us to HMRC and Companies House on your instruction. You can
          disconnect HMRC access at any time from your dashboard. Those bodies run their own services, and we are not
          responsible for their downtime, changes or decisions.
        </p>
      </LegalSection>

      <LegalSection title="6. Plans and payment">
        <p>
          Paid plans, prices and billing periods are shown on our <Link href="/pricing">Pricing page</Link> when you
          order. Prices include VAT where it applies. Unless the plan says otherwise, paid plans renew until you
          cancel. If you are a consumer, you have the statutory rights set out in the Consumer Contracts Regulations
          2013 and the Consumer Rights Act 2015, including a right to cancel within 14 days of purchase. If you ask us
          to start the service within that period, you must pay for what you have used. Nothing in these terms limits
          those rights.
        </p>
      </LegalSection>

      <LegalSection title="7. Acceptable use">
        <p>You must not:</p>
        <ul>
          <li>file information you know to be false or misleading;</li>
          <li>use the service for anyone without their authority;</li>
          <li>try to access other users&apos; data, probe or disrupt the service, or bypass its security;</li>
          <li>copy, resell or reverse engineer the service except as the law allows.</li>
        </ul>
        <p>We may suspend or close an account that breaches these terms or puts the service or other users at risk.</p>
      </LegalSection>

      <LegalSection title="8. Availability">
        <p>
          We work to keep the service running, but we cannot promise it will always be available or error free. We may
          change or withdraw features. Plan ahead and do not leave filing until the last day of a deadline.
        </p>
      </LegalSection>

      <LegalSection title="9. Our liability">
        <p>
          Nothing in these terms excludes or limits liability for death or personal injury caused by negligence, for
          fraud, or for anything else that cannot be limited by law, and it does not affect your statutory consumer
          rights.
        </p>
        <p>
          Subject to that, we are not liable for losses that were not reasonably foreseeable, for loss of profit,
          business or goodwill, or for penalties, interest or surcharges that arise from inaccurate information you
          supplied, from filing late, or from unavailability of HMRC or Companies House. Our total liability to you
          for any claim relating to the service is limited to the fees you paid us in the 12 months before the claim.
        </p>
      </LegalSection>

      <LegalSection title="10. Ending your account">
        <p>
          You can close your account at any time by contacting <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
          We handle your data as set out in the <Link href="/privacy">Privacy Policy</Link>, including keeping some
          financial records for as long as the law requires.
        </p>
      </LegalSection>

      <LegalSection title="11. Changes to these terms">
        <p>
          We may update these terms. We will tell you about material changes before they apply, and continuing to use
          the service afterwards means you accept them.
        </p>
      </LegalSection>

      <LegalSection title="12. Governing law">
        <p>
          These terms are governed by the law of England and Wales, and the courts of England and Wales have
          jurisdiction, although if you are a consumer living elsewhere in the UK you may also bring a claim in your
          local courts.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
