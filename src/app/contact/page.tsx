import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Mail, LifeBuoy, Clock, Building2 } from "lucide-react";
import { COMPANY, registeredOfficeOneLine } from "@/lib/company-info";
import { PublicHeader } from "@/components/shared/public-header";
import { PublicFooter } from "@/components/shared/public-footer";
import { ContactForm } from "./contact-form";
import { Reveal } from "@/components/shared/reveal";
import { SectionGlow } from "@/components/shared/section-glow";
import { getSiteSettings } from "@/lib/site-settings";

export const metadata: Metadata = {
  title: "Contact Us | TaxCorn",
  description:
    "Get in touch with the TaxCorn team. We're here to help with questions about VAT, Income Tax and Corporation Tax filing.",
};

const CONTACT_ITEMS = [
  { icon: Mail, key: "email" },
  { icon: LifeBuoy, key: "chat" },
  { icon: Clock, key: "response" },
] as const;

export default async function ContactPage() {
  const t = await getTranslations("contact");
  const { supportEmail } = await getSiteSettings();

  return (
    <div className="flex flex-1 flex-col">
      <PublicHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-premium-hero px-4 py-20 sm:px-6 lg:px-8">
          <SectionGlow variant="link" />
          <Reveal className="relative mx-auto max-w-3xl text-center">
            <h1 className="font-heading text-4xl font-bold text-navy dark:text-white sm:text-5xl">
              {t("hero.title")}
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">
              {t("hero.subtitle")}
            </p>
          </Reveal>

          <Reveal delay={0.1} className="relative mx-auto mt-14 grid max-w-5xl grid-cols-1 gap-10 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <div className="flex flex-col gap-6">
                {CONTACT_ITEMS.map((item) => (
                  <div key={item.key} className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal/10">
                      <item.icon className="h-5 w-5 text-teal" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-heading text-base font-semibold text-navy dark:text-white">
                        {t(`items.${item.key}.title`)}
                      </h3>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {item.key === "email" ? supportEmail : t(`items.${item.key}.desc`)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 rounded-2xl border border-border bg-premium-panel p-5 shadow-sm">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal/10">
                    <Building2 className="h-5 w-5 text-teal" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-heading text-base font-semibold text-navy dark:text-white">
                      Company details
                    </h3>
                    <address className="mt-1 text-sm not-italic leading-relaxed text-muted-foreground">
                      <span className="font-medium text-foreground">{COMPANY.legalName}</span>
                      <br />
                      Trading as {COMPANY.tradingName}
                      <br />
                      Registered in {COMPANY.jurisdiction}, company no. {COMPANY.companyNumber}
                      <br />
                      Registered office: {registeredOfficeOneLine}
                    </address>
                  </div>
                </div>
              </div>
            </div>
            <div className="lg:col-span-3">
              <ContactForm />
            </div>
          </Reveal>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
