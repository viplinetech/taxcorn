import Link from "next/link";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Check, X, ShieldCheck, ArrowRight } from "lucide-react";
import { PublicHeader } from "@/components/shared/public-header";
import { PublicFooter } from "@/components/shared/public-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { Reveal, RevealGroup, RevealItem } from "@/components/shared/reveal";
import { SectionGlow } from "@/components/shared/section-glow";
import { getPricingPlans, PLAN_KEYS, formatPrice } from "@/lib/pricing";
import { getPublishedFaqs } from "@/lib/faqs";
import { getSiteSettings } from "@/lib/site-settings";

export async function generateMetadata(): Promise<Metadata> {
  const [plans, { pricingVisible }] = await Promise.all([getPricingPlans(), getSiteSettings()]);
  return {
    title: "Pricing | TaxCorn",
    description: pricingVisible
      ? `Honest, transparent pricing for VAT, Income Tax and Corporation Tax filing. From ${formatPrice(plans.vat.price)}/year, no card required to start, 30-day money-back guarantee.`
      : "Honest, transparent pricing for VAT, Income Tax and Corporation Tax filing, coming soon. No card required to start.",
  };
}

const COMPARISON_ROW_KEYS = [
  "vatPrep",
  "incomeTax",
  "corpTax",
  "mtdSubmissions",
  "deadlineReminders",
  "guidance",
  "emailSupport",
] as const;

const COMPARISON_VALUES: (boolean | "priority")[][] = [
  [true, false, true, false],
  [false, true, true, false],
  [false, false, false, true],
  [true, true, true, false],
  [true, true, true, true],
  [true, true, true, true],
  [true, true, "priority", true],
];

export default async function PricingPage() {
  const t = await getTranslations("pricing");
  const [plans, faqs, { pricingVisible }] = await Promise.all([
    getPricingPlans(),
    getPublishedFaqs("pricing"),
    getSiteSettings(),
  ]);

  const planHeaders = PLAN_KEYS.map((key) => t(`plans.${key}.name`));

  return (
    <div className="flex flex-1 flex-col">
      <PublicHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-premium-hero px-4 py-20 sm:px-6 lg:px-8">
          <SectionGlow variant="coral" />
          <Reveal className="relative mx-auto max-w-3xl text-center">
            <h1 className="font-heading text-4xl font-bold text-navy dark:text-white sm:text-5xl">
              {t("hero.title")}
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">
              {t("hero.subtitle")}
            </p>
          </Reveal>

          <RevealGroup className="relative mx-auto mt-14 grid max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4" stagger={0.08}>
            {PLAN_KEYS.map((key) => {
              const plan = plans[key];
              const features = plan.features.length > 0 ? plan.features : (t.raw(`plans.${key}.features`) as string[]);
              const badge = plan.badge;
              return (
                <RevealItem
                  key={key}
                  className={cn(
                    "relative",
                    plan.highlight && "lg:-translate-y-2"
                  )}
                >
                  {badge && (
                    <span className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand-gradient px-4 py-1 text-xs font-semibold text-white shadow-brand">
                      {badge}
                    </span>
                  )}
                  <Card
                    className={cn(
                      "flex h-full flex-col rounded-2xl border-border shadow-sm transition-brand hover:-translate-y-1 hover:shadow-lg",
                      plan.highlight && "border-2 border-teal shadow-brand"
                    )}
                  >
                  <CardContent className="flex flex-1 flex-col gap-4 p-6">
                    <h3 className="font-heading text-xl font-semibold text-navy dark:text-white">
                      {t(`plans.${key}.name`)}
                    </h3>
                    <p className="text-sm text-muted-foreground">{t(`plans.${key}.desc`)}</p>
                    <div className="flex items-baseline gap-1">
                      {pricingVisible ? (
                        <>
                          <span className="font-mono text-3xl font-bold text-navy dark:text-white">
                            {formatPrice(plan.price)}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            /{plan.period === "year" ? "year" : "filing"}
                          </span>
                        </>
                      ) : (
                        <span className="font-mono text-xl font-bold text-navy dark:text-white">Coming soon</span>
                      )}
                    </div>
                    <ul className="flex flex-1 flex-col gap-2.5">
                      {features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm">
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-forest"
                            aria-hidden="true"
                          />
                          <span className="text-foreground/90">{f}</span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      asChild
                      className={cn(
                        "min-h-[48px] w-full rounded-full font-semibold transition-brand hover:scale-[1.02]",
                        plan.highlight
                          ? "bg-brand-gradient text-white shadow-brand"
                          : "bg-navy text-white hover:bg-navy/90"
                      )}
                    >
                      <Link href="/register">{t(`plans.${key}.cta`)}</Link>
                    </Button>
                  </CardContent>
                  </Card>
                </RevealItem>
              );
            })}
          </RevealGroup>

          {pricingVisible && (
            <div className="mx-auto mt-10 flex max-w-6xl justify-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-forest/20 bg-forest/10 px-5 py-2 text-sm font-medium text-forest">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                {t("guarantee")}
              </span>
            </div>
          )}
        </section>

        {/* Comparison table */}
        <section className="bg-card px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-center font-heading text-2xl font-bold text-navy dark:text-white sm:text-3xl">
              {t("comparison.heading")}
            </h2>
            <div className="mt-10 overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[640px] border-collapse text-sm">
                <thead>
                  <tr className="bg-teal/10">
                    <th className="p-4 text-left font-heading text-navy dark:text-white">
                      {t("comparison.featureCol")}
                    </th>
                    {planHeaders.map((h) => (
                      <th
                        key={h}
                        className="p-4 text-center font-heading text-navy dark:text-white"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROW_KEYS.map((rowKey, i) => (
                    <tr
                      key={rowKey}
                      className={cn(
                        "border-t border-border",
                        i % 2 === 1 && "bg-muted/30"
                      )}
                    >
                      <td className="p-4 font-medium text-foreground">
                        {t(`comparison.rows.${rowKey}`)}
                      </td>
                      {COMPARISON_VALUES[i].map((v, j) => (
                        <td key={j} className="p-4 text-center">
                          {v === "priority" ? (
                            <span className="text-xs font-semibold text-forest">
                              {t("comparison.priority")}
                            </span>
                          ) : v ? (
                            <Check
                              className="mx-auto h-4 w-4 text-forest"
                              aria-hidden="true"
                            />
                          ) : (
                            <X
                              className="mx-auto h-4 w-4 text-muted-foreground/40"
                              aria-hidden="true"
                            />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-center font-heading text-2xl font-bold text-navy dark:text-white sm:text-3xl">
              {t("faqHeading")}
            </h2>
            <Accordion type="single" collapsible className="mt-10 w-full">
              {faqs.map((faq, i) => (
                <AccordionItem key={faq.id} value={`item-${i}`}>
                  <AccordionTrigger className="min-h-[48px] text-left font-heading text-base text-navy dark:text-white">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* CTA */}
        <section className="px-4 py-16 sm:px-6 lg:px-8">
          <Reveal className="relative mx-auto flex max-w-4xl flex-col items-center overflow-hidden rounded-2xl bg-navy-gradient px-6 py-14 text-center shadow-lg">
            <div
              className="pointer-events-none absolute -top-16 -left-16 h-64 w-64 rounded-full bg-teal/20 blur-3xl"
              aria-hidden="true"
            />
            <h2 className="relative font-heading text-2xl font-bold text-white sm:text-3xl">
              {t("cta.title")}
            </h2>
            <p className="relative mt-3 max-w-xl text-white/70">
              {t("cta.subtitle")}
            </p>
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
