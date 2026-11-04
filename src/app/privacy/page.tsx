import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY, registeredOfficeOneLine } from "@/lib/company-info";
import { getSiteSettings } from "@/lib/site-settings";
import { LegalPage, LegalSection, LegalReviewNotice } from "@/components/shared/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy | TaxCorn",
  description: "How TaxCorn collects, uses, stores and protects your personal and tax information under UK GDPR.",
};

export default async function PrivacyPage() {
  const { supportEmail } = await getSiteSettings();

  return (
    <LegalPage
      title="Privacy Policy"
      intro={`This policy explains, in line with UK GDPR and the Data Protection Act 2018, what personal data ${COMPANY.tradingName} collects about you, why, who we share it with, how long we keep it, how we protect it and what rights you have over it. It applies to taxcorn.co.uk and the ${COMPANY.tradingName} service.`}
    >
      <LegalSection title="1. Who we are">
        <p>
          {COMPANY.tradingName} is operated by {COMPANY.legalName}, a company registered in {COMPANY.jurisdiction}{" "}
          (company number {COMPANY.companyNumber}). Our registered office is {registeredOfficeOneLine}. We are the
          data controller for the personal data described in this policy, meaning we decide why and how it is
          processed.
        </p>
        <p>
          For any privacy question, to exercise a right described below, or to raise a concern, contact us at{" "}
          <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
        </p>
      </LegalSection>

      <LegalSection title="2. What we collect, and where it comes from">
        <ul>
          <li><strong>Account details you give us:</strong> name, email address, telephone number (optional), a password (stored only as a one-way, salted hash we cannot reverse) and a profile photo (optional).</li>
          <li><strong>Business and tax details you give us:</strong> business name and type, Unique Taxpayer Reference, VAT registration number, company number, business address, and the figures, accounts and tax computations you enter or upload to prepare a Filing.</li>
          <li><strong>HMRC connection data:</strong> when you connect your Account to HMRC through HMRC&apos;s own sign-in, HMRC gives us an access token, a refresh token and your Government Gateway user ID, which we store encrypted at rest. We do not receive or store your Government Gateway password through this route.</li>
          <li><strong>Government Gateway credentials for Corporation Tax filing:</strong> where a Corporation Tax submission requires them, they pass through our systems only for that one submission and are never written to our database or logs.</li>
          <li><strong>Companies House data:</strong> when you search for or select a company, we read its public record held by Companies House (name, registered office, accounting reference dates, officers) to help pre-fill your form. This data originates from Companies House&apos;s own public register, not from you.</li>
          <li><strong>Messages you send us:</strong> your name, email address, the subject and content of any message sent through our contact form, support tickets, and questions you ask our help assistant.</li>
          <li><strong>Technical and security data:</strong> IP address, browser and device information, and an audit log of significant actions on your Account (for example sign-ins, changes and submissions), collected automatically to keep the Service secure and working correctly.</li>
          <li><strong>Payment data:</strong> if you subscribe to a paid plan, our payment provider, Stripe, processes your card details directly; we receive confirmation of payment and limited billing details (such as the last four digits of your card and the payment status), not your full card number.</li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Why we use it, and our lawful basis">
        <p>Under UK GDPR, we must have a lawful basis for each use of your personal data. Ours are:</p>
        <ul>
          <li><strong>To provide the Service you asked for:</strong> creating your Account, preparing, checking and submitting Filings, and connecting to HMRC and Companies House on your instruction. Lawful basis: performance of a contract with you (Article 6(1)(b)).</li>
          <li><strong>To keep the Service secure and prevent fraud, abuse and unauthorised access:</strong> audit logging, rate limiting on sign-in and sensitive endpoints, and bot detection on registration. Lawful basis: our legitimate interests in running a secure service, balanced against your rights; you can ask us about this balancing test at any time.</li>
          <li><strong>To meet our own legal obligations:</strong> for example retaining financial and anti-fraud records as UK law requires. Lawful basis: legal obligation (Article 6(1)(c)).</li>
          <li><strong>To respond to your questions, support requests and complaints.</strong> Lawful basis: performance of a contract, or our legitimate interest in providing good customer service where you are not yet a customer.</li>
          <li><strong>To send you service and account emails</strong> (for example confirming a submission or a security alert). Lawful basis: performance of a contract, or legitimate interests for essential account notices.</li>
          <li><strong>To send you marketing or newsletter emails,</strong> only where you have opted in. Lawful basis: consent, which you can withdraw at any time using the unsubscribe link or by contacting us.</li>
        </ul>
        <p>We do not sell your personal data, and we do not use it to serve you advertising.</p>
      </LegalSection>

      <LegalSection title="4. Automated decision-making">
        <p>
          We do not use your personal data to make any decision about you (for example, whether to accept you as a
          customer) by automated means alone, without human involvement, that would have a legal or similarly
          significant effect on you. The figures the Service calculates are tools for you to review, not automated
          decisions about you.
        </p>
      </LegalSection>

      <LegalSection title="5. Who we share it with">
        <p>
          We share personal data only where it is needed to provide the Service, and always under a contract that
          requires the recipient to protect it appropriately. We share with:
        </p>
        <ul>
          <li><strong>HMRC</strong> and <strong>Companies House,</strong> when you instruct us to submit a Filing or look up company information on your behalf. They are themselves data controllers of the data once you file it with them.</li>
          <li><strong>Our hosting provider,</strong> which operates the servers and database on which the Service and your data run.</li>
          <li><strong>Cloudflare,</strong> which provides DNS, network and bot protection (Turnstile) and email routing for our support address.</li>
          <li><strong>Resend,</strong> which delivers transactional and contact-form emails on our behalf.</li>
          <li><strong>Stripe,</strong> our payment provider, to process subscription and one-off payments, where you take out a paid plan or pay for a filing.</li>
          <li><strong>Google (Gemini API),</strong> which powers the optional help assistant. Questions you type into the assistant are sent to Google to generate a response; please do not enter personal, financial or tax reference details into that assistant.</li>
          <li><strong>Google Drive,</strong> which stores encrypted, access-restricted backups of our database for disaster recovery. These backups are not used for any other purpose and are automatically deleted after 30 days.</li>
          <li><strong>Professional advisers (for example our own accountants or lawyers), insurers, and law enforcement or regulatory authorities,</strong> where necessary to obtain advice, defend a legal claim, or comply with the law.</li>
          <li>A buyer of our business or its assets, if we are ever involved in a merger, acquisition or sale, subject to that buyer continuing to protect your data under an equivalent policy.</li>
        </ul>
        <p>
          Some of these providers may process data outside the UK (for example, in the EU or the United States). Where
          they do, we rely on a UK adequacy regulation, the UK International Data Transfer Addendum to the EU Standard
          Contractual Clauses, or another safeguard recognised under UK GDPR. You can ask us for details of the
          safeguard used for a specific transfer.
        </p>
      </LegalSection>

      <LegalSection title="6. How long we keep it">
        <ul>
          <li><strong>Account and Filing records:</strong> for as long as your Account is open, and after closure for as long as UK law requires us to retain financial and tax-adjacent records (generally up to six years from the end of the relevant accounting or tax period, longer in specific cases such as an open HMRC enquiry), after which we delete or anonymise it.</li>
          <li><strong>Contact-form messages and support tickets:</strong> for as long as needed to handle your request and any reasonably foreseeable follow-up, normally no more than two years from the last related contact.</li>
          <li><strong>Audit logs:</strong> active entries are kept for normal operational and security purposes; archived entries are permanently deleted 30 days after archiving.</li>
          <li><strong>Marketing consent records:</strong> until you withdraw consent, plus a short period afterwards to evidence that we honoured the withdrawal.</li>
        </ul>
        <p>Where we no longer need personal data for these purposes, we delete or anonymise it on a routine basis.</p>
      </LegalSection>

      <LegalSection id="gdpr" title="7. Your rights under UK GDPR">
        <p>Subject to certain conditions and exemptions set out in law, you have the right to:</p>
        <ul>
          <li><strong>be informed</strong> about how we use your data, which this policy does;</li>
          <li><strong>access</strong> a copy of the personal data we hold about you;</li>
          <li><strong>rectification</strong> of personal data that is inaccurate or incomplete;</li>
          <li><strong>erasure</strong> of your personal data, where we have no continuing lawful reason to keep it;</li>
          <li><strong>restrict</strong> our processing of your data in certain circumstances, for example while a dispute about accuracy is resolved;</li>
          <li><strong>object</strong> to processing based on our legitimate interests, or to direct marketing at any time;</li>
          <li><strong>data portability,</strong> to receive data you gave us in a structured, machine-readable format, where we process it by automated means on the basis of consent or contract;</li>
          <li><strong>withdraw consent</strong> at any time, where we rely on consent, without affecting processing already carried out.</li>
        </ul>
        <p>
          To exercise any of these rights, email <a href={`mailto:${supportEmail}`}>{supportEmail}</a>. We will not
          charge a fee in normal cases, and we aim to respond within one calendar month of a valid request, extendable
          by a further two months for complex or numerous requests, in which case we will tell you. We may need to
          verify your identity before acting on a request, to protect your data from being disclosed to the wrong
          person.
        </p>
        <p>
          If you are unhappy with how we have handled your personal data, you have the right to complain to the UK
          supervisory authority, the Information Commissioner&apos;s Office, at{" "}
          <a href="https://ico.org.uk/make-a-complaint/" rel="noopener noreferrer" target="_blank">ico.org.uk</a> or
          0303 123 1113. We would welcome the opportunity to resolve your concern directly first, at{" "}
          <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
        </p>
      </LegalSection>

      <LegalSection title="8. How we protect your data">
        <p>
          We use technical and organisational measures appropriate to the sensitivity of tax and financial data,
          including HTTPS encryption in transit, encrypted storage of HMRC connection tokens, one-way hashing of
          passwords, role-based access controls that keep staff tools separate from customer accounts, rate limiting
          and bot protection on sensitive endpoints, and audit logging of significant account actions. Full detail is
          on our <Link href="/security">Security page</Link>.
        </p>
        <p>
          No system can be guaranteed completely secure. If a personal data breach occurs that is likely to result in
          a risk to your rights and freedoms, we will notify the ICO within 72 hours of becoming aware of it where the
          law requires, and will notify you directly without undue delay where the breach is likely to result in a
          high risk to you.
        </p>
      </LegalSection>

      <LegalSection title="9. Children">
        <p>
          The Service is intended for adults aged 18 or over acting for themselves or for a business. We do not
          knowingly collect personal data from children.
        </p>
      </LegalSection>

      <LegalSection title="10. Cookies">
        <p>
          We use cookies and similar technologies only where strictly necessary to run the Service, or to remember
          settings you have chosen. See our <Link href="/cookies">Cookie Policy</Link> for the full list and their
          purposes.
        </p>
      </LegalSection>

      <LegalSection title="11. Changes to this policy">
        <p>
          We may update this policy from time to time, for example to reflect a new feature, a new service provider,
          or a change in the law. The date at the top shows when it last changed. Where a change is material, we will
          take reasonable steps to tell you, for example by email or a notice within the Service, before it takes
          effect.
        </p>
      </LegalSection>

      <LegalReviewNotice />
    </LegalPage>
  );
}
