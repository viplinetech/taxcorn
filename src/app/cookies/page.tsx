import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY } from "@/lib/company-info";
import { getSiteSettings } from "@/lib/site-settings";
import { LegalPage, LegalSection, LegalReviewNotice } from "@/components/shared/legal-page";

export const metadata: Metadata = {
  title: "Cookie Policy | TaxCorn",
  description: "The cookies and similar storage TaxCorn uses, and why.",
};

const COOKIES = [
  {
    name: "next-auth.session-token (and related next-auth cookies)",
    purpose: "Keeps you signed in and protects sign-in against forgery.",
    duration: "Session, or up to 30 days",
    type: "Strictly necessary",
  },
  {
    name: "taxcorn-locale",
    purpose: "Remembers your chosen language.",
    duration: "Up to 1 year",
    type: "Functional",
  },
  {
    name: "Theme preference (browser local storage)",
    purpose: "Remembers light or dark mode.",
    duration: "Until you clear it",
    type: "Functional",
  },
  {
    name: "Cloudflare Turnstile",
    purpose: "Checks that a registration is made by a person, not a bot. Set by Cloudflare when the check runs.",
    duration: "Session",
    type: "Strictly necessary (security)",
  },
] as const;

export default async function CookiesPage() {
  const { supportEmail } = await getSiteSettings();

  return (
    <LegalPage
      title="Cookie Policy"
      intro={`This policy explains the cookies and similar technologies ${COMPANY.tradingName} uses on taxcorn.co.uk.`}
    >
      <LegalSection title="What are cookies?">
        <p>
          Cookies are small files a website stores on your device. Similar technologies, such as browser local
          storage, work in the same way and are covered by this policy.
        </p>
      </LegalSection>

      <LegalSection title="What we use">
        <p>
          We use only cookies that are strictly necessary to run the service or to remember settings you chose. We
          do not use advertising or analytics cookies, and we do not share cookie data with advertisers.
        </p>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="p-3 font-semibold">Name</th>
                <th className="p-3 font-semibold">Purpose</th>
                <th className="p-3 font-semibold">Duration</th>
                <th className="p-3 font-semibold">Type</th>
              </tr>
            </thead>
            <tbody>
              {COOKIES.map((c) => (
                <tr key={c.name} className="border-t border-border align-top">
                  <td className="p-3 font-medium">{c.name}</td>
                  <td className="p-3 text-muted-foreground">{c.purpose}</td>
                  <td className="p-3 text-muted-foreground">{c.duration}</td>
                  <td className="p-3 text-muted-foreground">{c.type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Under the Privacy and Electronic Communications Regulations 2003 (PECR), consent is not required for cookies
          that are strictly necessary to provide a service you have asked for, such as keeping you signed in, or for
          cookies that merely remember a preference you have set. Because every cookie listed above falls into one of
          those categories, UK law does not require us to ask for your consent before setting them. If we ever add
          analytics, advertising or other non-essential cookies, we will ask for your consent through a cookie banner
          before setting them and will update this page to describe them.
        </p>
      </LegalSection>

      <LegalSection title="Managing cookies">
        <p>
          You can block or delete cookies in your browser settings. If you block the strictly necessary ones, you will
          not be able to sign in.
        </p>
      </LegalSection>

      <LegalSection title="More information">
        <p>
          See our <Link href="/privacy">Privacy Policy</Link> for how we handle personal data, or contact us at{" "}
          <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
        </p>
      </LegalSection>

      <LegalReviewNotice />
    </LegalPage>
  );
}
