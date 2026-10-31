import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY, registeredOfficeOneLine } from "@/lib/company-info";
import { getSiteSettings } from "@/lib/site-settings";
import { LegalPage, LegalSection, LegalReviewNotice } from "@/components/shared/legal-page";

export const metadata: Metadata = {
  title: "Terms of Service | TaxCorn",
  description: "The terms that apply when you use the TaxCorn tax filing service.",
};

export default async function TermsPage() {
  const { supportEmail } = await getSiteSettings();

  return (
    <LegalPage
      title="Terms of Service"
      intro={`These terms form a legally binding agreement between you and ${COMPANY.legalName} ("${COMPANY.tradingName}", "we", "us", "our") when you register for or use the ${COMPANY.tradingName} service at taxcorn.co.uk (the "Service"). By creating an account, or by using the Service in any way, you accept these terms. If you do not accept them, do not use the Service. Read them together with our Privacy Policy and Cookie Policy.`}
    >
      <LegalSection title="1. Who we are">
        <p>
          {COMPANY.tradingName} is a trading name of {COMPANY.legalName}, a company registered in{" "}
          {COMPANY.jurisdiction} under company number {COMPANY.companyNumber}, with its registered office at{" "}
          {registeredOfficeOneLine}. You can contact us about these terms at{" "}
          <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
        </p>
      </LegalSection>

      <LegalSection title="2. Definitions">
        <ul>
          <li><strong>"Account"</strong> means the registered user account through which you access the Service.</li>
          <li><strong>"Content"</strong> means any data, figures, documents, accounts or tax computations you enter, upload or generate using the Service.</li>
          <li><strong>"Filing"</strong> means a return or submission made or prepared through the Service, including VAT returns, Income Tax submissions under Making Tax Digital, Corporation Tax (CT600) returns and Companies House filings.</li>
          <li><strong>"HMRC"</strong> means His Majesty&apos;s Revenue and Customs. <strong>"Companies House"</strong> means the UK registrar of companies.</li>
          <li><strong>"Order"</strong> means your selection of a paid plan as shown on our <Link href="/pricing">Pricing page</Link> at the time you subscribe.</li>
        </ul>
      </LegalSection>

      <LegalSection title="3. What the Service is, and what it is not">
        <p>
          {COMPANY.tradingName} is software that helps you prepare, check and submit Filings to HMRC and, where
          offered, Companies House, using the official channels those bodies provide for software to connect to them.
        </p>
        <p>The Service is not, and nothing in it should be taken as:</p>
        <ul>
          <li>advice from a qualified accountant, tax adviser or solicitor;</li>
          <li>a guarantee that a Filing is correct, complete, optimal, or will be accepted without query or enquiry by HMRC or Companies House;</li>
          <li>a substitute for professional advice on your specific circumstances, particularly for complex, high-value or unusual transactions.</li>
        </ul>
        <p>
          Using the Service does not create an accountant-client, solicitor-client or other professional adviser
          relationship between you and us. Some filing routes within the Service may operate in a limited, test or
          beta capacity while software recognition with HMRC or Companies House for that filing type is in progress;
          where that applies, the Service will say so and will not represent a submission as accepted until the
          relevant authority has confirmed it.
        </p>
      </LegalSection>

      <LegalSection title="4. Eligibility and your Account">
        <ul>
          <li>You must be at least 18 years old and have authority to act for, and to file on behalf of, the business, company or individual whose details you enter.</li>
          <li>If you create an Account on behalf of a company or other organisation, you confirm you are authorised to bind that organisation to these terms, and "you" in these terms includes that organisation.</li>
          <li>The information you give us, including when registering, must be accurate, and you must keep it up to date.</li>
          <li>You are responsible for keeping your password, and any Government Gateway or other third-party credentials you use with the Service, confidential. You are responsible for all activity carried out through your Account, whether or not authorised by you, except to the extent it results from our breach of these terms or our negligence.</li>
          <li>You must tell us immediately at <a href={`mailto:${supportEmail}`}>{supportEmail}</a> if you believe your Account or credentials have been compromised.</li>
          <li>We may suspend or close an Account that breaches section 8 (Acceptable use), where we reasonably believe it is being used fraudulently or to launder money, or where we are required to by law or by HMRC or Companies House.</li>
        </ul>
      </LegalSection>

      <LegalSection title="5. Your responsibility for what you file">
        <p>
          UK tax law makes the taxpayer, officer or director personally responsible for the accuracy of a return, for
          filing it on time, and for paying any tax due on time, regardless of what software was used to prepare or
          submit it. That responsibility is not transferred to us by your use of the Service. In particular:
        </p>
        <ul>
          <li>Figures, calculations and pre-filled information shown by the Service are tools to assist you, not a final determination of your tax position. You must review every figure, box and attachment before you submit.</li>
          <li>For Corporation Tax, any accounts and tax computation attached to a return must be properly prepared, in the inline XBRL format HMRC requires, by you or your accountant. We validate uploaded files only for basic file structure (size, well-formedness and the presence of expected tags) and do not check, and are not responsible for, their accounting or tax content.</li>
          <li>Where the Service indicates that a particular situation is not currently supported (for example, at the time of writing, group relief claims or R&amp;D tax relief claims within a Corporation Tax return), you must file that Filing through another route. Attempting to force an unsupported case through the Service, or to misstate your circumstances to avoid a restriction, is a breach of these terms.</li>
          <li>A Filing is only legally submitted once the relevant authority (HMRC or Companies House) has acknowledged and accepted it. A record saved as a draft within the Service is not a Filing and has not been sent anywhere. We display the status reported back to us by HMRC or Companies House as accurately as we can, but that status is set by them, not by us.</li>
          <li>Deadlines, interest and penalties are set by HMRC, Companies House and UK law, not by us. You remain responsible for meeting them, and we recommend you do not leave a Filing until the day it is due.</li>
        </ul>
      </LegalSection>

      <LegalSection title="6. Connecting to HMRC and Companies House">
        <p>
          Where you choose to connect your Account to HMRC (for example via HMRC&apos;s own sign-in for VAT and Income
          Tax, or by entering Government Gateway credentials for a Corporation Tax submission) or to look up data from
          Companies House, you instruct and authorise us to exchange the relevant data with HMRC or Companies House
          for the purpose of that connection or Filing. You can withdraw an HMRC connection from your dashboard at any
          time; doing so does not withdraw or amend anything already filed.
        </p>
        <p>
          HMRC and Companies House are independent public bodies that run their own systems outside our control. We
          are not responsible for their downtime, scheduled maintenance, changes to their requirements or formats, or
          for any decision they make on a Filing, including rejections, enquiries or penalties.
        </p>
      </LegalSection>

      <LegalSection title="7. Plans, payment and cancellation">
        <p>
          Paid plans, prices and billing periods are shown on our <Link href="/pricing">Pricing page</Link> at the
          time you place an Order, and prices include VAT where it applies. Payment is processed by our
          payment provider; we do not store your full card details.
        </p>
        <ul>
          <li>Unless the plan you choose says otherwise, a paid plan renews automatically at the end of its billing period until you cancel it, and we will take payment using your saved payment method on or around the renewal date.</li>
          <li>You can cancel future renewal at any time from your account settings or by emailing <a href={`mailto:${supportEmail}`}>{supportEmail}</a>. Cancellation takes effect at the end of the current billing period, and you keep access until then, unless we agree otherwise with you.</li>
          <li>If you are a consumer (acting for purposes outside any trade, business, craft or profession), the Consumer Contracts Regulations 2013 give you a 14-day right to cancel an Order for a refund, starting from the day after the Order is placed. If you ask us to begin supplying the Service within that 14 days and then cancel, you must pay for the proportion of the Service already supplied up to the point you tell us you are cancelling.</li>
          <li>Outside that statutory right, fees already paid for a billing period that has started are non-refundable, except where the law requires a refund or we agree one at our discretion, for example where we have failed to supply the Service as described.</li>
          <li>If a payment fails, we may suspend paid features of your Account until it is resolved, after giving you reasonable notice where practical.</li>
        </ul>
        <p>Nothing in this section limits your other statutory consumer rights.</p>
      </LegalSection>

      <LegalSection title="8. Acceptable use">
        <p>When using the Service, you must not:</p>
        <ul>
          <li>submit, or attempt to submit, information you know or suspect to be false, inaccurate or misleading, or file on behalf of a person or entity without their authority;</li>
          <li>use the Service for any unlawful purpose, including tax evasion, fraud or money laundering;</li>
          <li>attempt to access another user&apos;s Account or data, or any part of the Service or its systems you are not authorised to access;</li>
          <li>probe, scan, disrupt, overload or interfere with the Service, its security measures, or the systems of HMRC or Companies House accessed through it;</li>
          <li>reverse engineer, decompile or attempt to extract the source code of the Service, except to the extent applicable law permits this despite this restriction;</li>
          <li>copy, resell, sublicense or make the Service available to third parties otherwise than through your own authorised use of your Account;</li>
          <li>upload any file containing malicious code, or content that infringes a third party&apos;s rights.</li>
        </ul>
        <p>
          We may investigate suspected breaches of this section and may suspend or close an Account where we
          reasonably believe a breach has occurred, where appropriate reporting the matter to HMRC, Companies House,
          the police or another relevant authority.
        </p>
      </LegalSection>

      <LegalSection title="9. Intellectual property">
        <p>
          The Service, including its software, design, text and branding, belongs to us or our licensors and is
          protected by copyright, database rights, trade mark and other intellectual property laws. We grant you a
          personal, non-exclusive, non-transferable licence to use the Service in accordance with these terms for
          your own tax and company filing purposes. You retain all rights in the Content you submit; by submitting it
          you grant us a licence to use it only to provide the Service to you, including sending it to HMRC or
          Companies House on your instruction.
        </p>
      </LegalSection>

      <LegalSection title="10. Availability, changes and support">
        <p>
          We work to keep the Service available and accurate, but we do not guarantee it will be uninterrupted, timely
          or error free, and we may carry out maintenance, or suspend access, at reasonable times and with notice
          where practical. We may change, add to or withdraw features of the Service, provided that where a change
          materially reduces functionality you are paying for, we will give you reasonable notice and, where
          appropriate, a pro-rata refund for the affected period. We provide support in the way described on our{" "}
          <Link href="/help">Help</Link> and <Link href="/contact">Contact</Link> pages.
        </p>
      </LegalSection>

      <LegalSection title="11. Our liability to you">
        <p>
          Nothing in these terms excludes or limits our liability for death or personal injury caused by our
          negligence, for fraud or fraudulent misrepresentation, for breach of the statutory implied terms as to
          title, or for anything else which cannot lawfully be excluded or limited. Nothing in these terms affects
          your statutory rights as a consumer.
        </p>
        <p>Subject to the paragraph above, we are not liable to you for:</p>
        <ul>
          <li>any loss that was not a reasonably foreseeable consequence of our breach of these terms at the time you started using the Service;</li>
          <li>loss of profit, revenue, business, goodwill or anticipated savings;</li>
          <li>any penalty, interest, surcharge, enquiry cost or other consequence arising from information you supplied that was inaccurate or incomplete, from a Filing made or not made late, or from the unavailability, rejection decision or processing of HMRC or Companies House;</li>
          <li>loss or corruption of data to the extent caused by you or by a third-party system outside our reasonable control.</li>
        </ul>
        <p>
          Subject to the first paragraph of this section, our total liability to you arising out of or in connection
          with the Service, whether in contract, tort (including negligence), under statute or otherwise, is limited
          to the greater of £100 or the total fees you paid us for the Service in the 12 months before the event
          giving rise to the claim.
        </p>
        <p>
          If you are a business customer, this section 11 sets out our entire liability, and all conditions,
          warranties and representations not expressly stated in these terms (whether implied by statute, common law
          or otherwise) are excluded to the fullest extent permitted by law.
        </p>
      </LegalSection>

      <LegalSection title="12. Indemnity">
        <p>
          You agree to indemnify us against any claim, liability, cost or expense (including reasonable legal costs)
          that we suffer or incur as a result of your breach of these terms, your misuse of the Service, or Content
          you submit that is unlawful or infringes a third party&apos;s rights, except to the extent we caused or
          contributed to the claim.
        </p>
      </LegalSection>

      <LegalSection title="13. Ending your Account">
        <p>
          You can close your Account at any time by contacting <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
          We may suspend or close your Account for the reasons set out in sections 4 and 8, or on 30 days&apos; written
          notice for any other reason, except that we will not do so in a way that leaves an in-progress Filing
          unreasonably stranded without notice. On closure, we handle your data as set out in our{" "}
          <Link href="/privacy">Privacy Policy</Link>, including keeping some records for as long as the law requires.
        </p>
      </LegalSection>

      <LegalSection title="14. Force majeure">
        <p>
          We are not in breach of these terms, and are not liable for delay or failure to perform, to the extent that
          the delay or failure results from events outside our reasonable control, including failures or changes at
          HMRC, Companies House, our hosting, payment or email providers, internet or power outages, or other events
          of a similar nature.
        </p>
      </LegalSection>

      <LegalSection title="15. General">
        <ul>
          <li><strong>Entire agreement.</strong> These terms, together with our Privacy Policy, Cookie Policy and the Order you place, are the entire agreement between us about the Service, and replace any earlier discussions or agreements about it.</li>
          <li><strong>Severability.</strong> If any part of these terms is found unenforceable, the rest continues to apply.</li>
          <li><strong>No waiver.</strong> If we do not enforce a right under these terms, that does not mean we give it up.</li>
          <li><strong>Assignment.</strong> You may not transfer your rights or obligations under these terms without our consent. We may transfer ours to another company that continues to provide the Service, provided this does not reduce your rights.</li>
          <li><strong>Third-party rights.</strong> Except as the law otherwise requires, a person who is not a party to these terms has no right under the Contracts (Rights of Third Parties) Act 1999 to enforce any term of them.</li>
          <li><strong>Notices.</strong> We may give you notice by email to the address on your Account, or by a prominent notice within the Service.</li>
        </ul>
      </LegalSection>

      <LegalSection title="16. Changes to these terms">
        <p>
          We may update these terms from time to time, for example to reflect a change in the law, in HMRC or
          Companies House requirements, or in the Service. We will give you reasonable notice of a material change,
          for example by email or a notice within the Service, before it takes effect. Continuing to use the Service
          after a change takes effect means you accept the updated terms; if you do not accept them, you should stop
          using the Service and may close your Account as described in section 13.
        </p>
      </LegalSection>

      <LegalSection title="17. Complaints and disputes">
        <p>
          If something goes wrong, please contact us first at <a href={`mailto:${supportEmail}`}>{supportEmail}</a> so
          we have the chance to put it right. We aim to acknowledge complaints within 5 working days and resolve them
          within 20 working days.
        </p>
      </LegalSection>

      <LegalSection title="18. Governing law and jurisdiction">
        <p>
          These terms, and any dispute or claim arising out of or in connection with them or their subject matter, are
          governed by the law of England and Wales. The courts of England and Wales have exclusive jurisdiction to
          settle any such dispute or claim, except that if you are a consumer resident in Scotland or Northern
          Ireland, you may also bring proceedings in the courts of the country you live in, and mandatory consumer
          protection laws of the country you live in may apply alongside these terms.
        </p>
      </LegalSection>

      <LegalReviewNotice />
    </LegalPage>
  );
}
