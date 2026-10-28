import Link from "next/link";
import type { Metadata } from "next";
import { COMPANY, registeredOfficeOneLine } from "@/lib/company-info";
import { getTranslations } from "next-intl/server";
import { Heart, Target, Users, ArrowRight } from "lucide-react";
import { PublicHeader } from "@/components/shared/public-header";
import { PublicFooter } from "@/components/shared/public-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Reveal, RevealGroup, RevealItem } from "@/components/shared/reveal";
import { SectionGlow } from "@/components/shared/section-glow";

export const metadata: Metadata = {
  title: "About Us | TaxCorn",
  description:
    "TaxCorn was built to make UK tax filing simple, honest and stress-free for sole traders, landlords and small businesses.",
};

const VALUES = [
  { icon: Heart, key: "plainEnglish" },
  { icon: Target, key: "honestPricing" },
  { icon: Users, key: "realPeople" },
] as const;

export default async function AboutPage() {
  const t = await getTranslations("about");

  return (
    <div className="flex flex-1 flex-col">
      <PublicHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-premium-hero px-4 py-20 sm:px-6 lg:px-8">
          <SectionGlow variant="teal" />
          <Reveal className="relative mx-auto max-w-3xl text-center">
            <h1 className="font-heading text-4xl font-bold text-navy dark:text-white sm:text-5xl">
              {t("hero.title")}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              {t("hero.desc")}
            </p>
          </Reveal>
        </section>

        <section className="bg-card px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="font-heading text-2xl font-bold text-navy dark:text-white sm:text-3xl">
                {t("values.heading")}
              </h2>
            </div>
            <RevealGroup className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3" stagger={0.1}>
              {VALUES.map((v) => (
                <RevealItem key={v.key}>
                  <Card className="h-full rounded-2xl border-border shadow-sm transition-brand hover:-translate-y-1 hover:shadow-lg">
                    <CardContent className="flex h-full flex-col items-center gap-3 p-6 text-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal/10">
                        <v.icon className="h-6 w-6 text-teal" aria-hidden="true" />
                      </div>
                      <h3 className="font-heading text-lg font-semibold text-navy dark:text-white">
                        {t(`values.${v.key}.title`)}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {t(`values.${v.key}.desc`)}
                      </p>
                    </CardContent>
                  </Card>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>

        <section className="relative overflow-hidden bg-premium-hero px-4 py-20 sm:px-6 lg:px-8">
          <SectionGlow variant="link" />
          <Reveal className="relative mx-auto max-w-3xl">
            <h2 className="text-center font-heading text-2xl font-bold text-navy dark:text-white sm:text-3xl">
              {t("story.heading")}
            </h2>
            <div className="mt-8 flex flex-col gap-5 text-base leading-relaxed text-foreground/90">
              <p>{t("story.p1")}</p>
              <p>{t("story.p2")}</p>
              <p>{t("story.p3")}</p>
            </div>

            <div className="mt-10 rounded-2xl border border-border bg-premium-panel px-6 py-5 text-center shadow-sm">
              <p className="text-sm text-muted-foreground">
                TaxCorn is a product of{" "}
                <span className="font-semibold text-navy dark:text-white">{COMPANY.legalName}</span>
                , a company registered in {COMPANY.jurisdiction} (company no. {COMPANY.companyNumber}). Registered
                office: {registeredOfficeOneLine}.
              </p>
            </div>
          </Reveal>
        </section>

        <section className="px-4 py-16 sm:px-6 lg:px-8">
          <Reveal className="relative mx-auto flex max-w-4xl flex-col items-center overflow-hidden rounded-2xl bg-navy-gradient px-6 py-14 text-center shadow-lg">
            <div
              className="pointer-events-none absolute -top-16 -left-16 h-64 w-64 rounded-full bg-teal/20 blur-3xl"
              aria-hidden="true"
            />
            <h2 className="relative font-heading text-2xl font-bold text-white sm:text-3xl">
              {t("cta.title")}
            </h2>
            <Button
              asChild
              size="lg"
              variant="cta"
              className="relative mt-8 min-h-[48px] gap-2 rounded-full px-8 text-base font-semibold transition-brand hover:scale-[1.02]"
            >
              <Link href="/register">
                {t("cta.button")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </Reveal>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
