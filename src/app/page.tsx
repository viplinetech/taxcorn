import Link from "next/link";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import {
  ShieldCheck,
  Lock,
  CreditCard,
  FileCheck2,
  Receipt,
  Landmark,
  Building2,
  Link2,
  PenSquare,
  Send,
  Star,
  ArrowRight,
  Check,
  KeyRound,
  EyeOff,
} from "lucide-react";
import { PublicHeader } from "@/components/shared/public-header";
import { PublicFooter } from "@/components/shared/public-footer";
import { SloganBadge } from "@/components/shared/slogan-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Reveal, RevealGroup, RevealItem } from "@/components/shared/reveal";
import { HeroParallax } from "@/components/shared/hero-parallax";
import { ProductMockPanel } from "@/components/shared/product-mock-panel";
import { SectionGlow } from "@/components/shared/section-glow";
import { TestimonialCarousel } from "@/components/shared/testimonial-carousel";
import { getPricingPlans, formatPricePeriod } from "@/lib/pricing";
import { getPublishedTestimonials } from "@/lib/testimonials";
import { getPublishedFaqs } from "@/lib/faqs";
import { getSiteSettings } from "@/lib/site-settings";

export async function generateMetadata(): Promise<Metadata> {
  const [plans, { pricingVisible }] = await Promise.all([getPricingPlans(), getSiteSettings()]);
  return {
    title: "TaxCorn | File Your UK Taxes in Minutes",
    description: pricingVisible
      ? `The smarter, simpler way to file VAT, Income Tax and Corporation Tax directly to HMRC. From ${formatPricePeriod(plans.vat, "short")}, built for Making Tax Digital, no card required to start.`
      : "The smarter, simpler way to file VAT, Income Tax and Corporation Tax directly to HMRC. Built for Making Tax Digital, no card required to start.",
  };
}

const TRUST_ITEMS = [
  { icon: Landmark, key: "mtd" },
  { icon: Lock, key: "encryption" },
  { icon: CreditCard, key: "noCard" },
  { icon: ShieldCheck, key: "gdpr" },
] as const;

const SERVICES = [
  {
    icon: Receipt,
    key: "vat",
    planKey: "vat",
    accent: "teal",
    features: ["MTD-compatible VAT return builder", "Auto box 3 & 5 calculations", "Quarterly deadline reminders"],
  },
  {
    icon: FileCheck2,
    key: "incomeTax",
    planKey: "incomeTax",
    accent: "link",
    features: ["Quarterly updates + final declaration", "For sole traders and landlords", "Self-employment & property income"],
  },
  {
    icon: Building2,
    key: "corpTax",
    planKey: "ct600",
    accent: "forest",
    features: ["CT600 preparation and filing", "iXBRL accounts upload", "Companies House filing support"],
  },
] as const;

const SECURITY_ITEMS = [
  {
    icon: KeyRound,
    title: "Secure OAuth with HMRC",
    desc: "We connect to HMRC using their official OAuth flow. Your Government Gateway password is never seen or stored by TaxCorn.",
  },
  {
    icon: Lock,
    title: "Bank-level encryption",
    desc: "All data is encrypted in transit and at rest, with HMRC-mandated fraud prevention headers on every submission.",
  },
  {
    icon: EyeOff,
    title: "We never sell your data",
    desc: "Your financial information is used only to prepare and file your return. No third-party sharing, no ad targeting, ever.",
  },
] as const;

const STEPS = [
  { icon: Link2, key: "connect" },
  { icon: PenSquare, key: "prepare" },
  { icon: Send, key: "submit" },
] as const;

const accentMap: Record<string, { bg: string; text: string; ring: string }> = {
  teal: { bg: "bg-teal/10", text: "text-teal", ring: "ring-teal/20" },
  link: { bg: "bg-[var(--link)]/10", text: "text-[var(--link)]", ring: "ring-[var(--link)]/20" },
  forest: { bg: "bg-forest/10", text: "text-forest", ring: "ring-forest/20" },
};

export default async function Home() {
  const t = await getTranslations("home");
  const [plans, testimonials, faqs, { pricingVisible }] = await Promise.all([
    getPricingPlans(),
    getPublishedTestimonials(),
    getPublishedFaqs("home"),
    getSiteSettings(),
  ]);

  return (
    <div className="flex flex-1 flex-col overflow-x-clip">
      <PublicHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-background px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <HeroParallax />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <Reveal>
              <SloganBadge />
              <h1 className="mt-5 font-heading text-4xl font-bold leading-[1.08] text-navy dark:text-white sm:text-5xl lg:text-6xl">
                {t("hero.title")}
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                {t("hero.subtitle")}
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Button
                  asChild
                  size="lg"
                  variant="cta"
                  className="min-h-[48px] rounded-full px-8 text-base font-semibold transition-brand hover:scale-[1.02]"
                >
                  <Link href="/register">{t("hero.ctaPrimary")}</Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="min-h-[48px] rounded-full border-navy/20 px-8 text-base text-navy transition-brand hover:scale-[1.02] hover:bg-navy/5 dark:border-white/20 dark:text-white dark:hover:bg-white/10"
                >
                  <Link href="/how-it-works">{t("hero.ctaSecondary")}</Link>
                </Button>
              </div>

              {/* Inline trust strip */}
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
                {TRUST_ITEMS.slice(0, 3).map((item) => (
                  <span
                    key={item.key}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground sm:text-sm"
                  >
                    <item.icon className="h-4 w-4 text-forest" aria-hidden="true" />
                    {t(`trust.${item.key}`)}
                  </span>
                ))}
              </div>
            </Reveal>

            {/* Product mock panel */}
            <Reveal delay={0.15} className="relative mx-auto w-full max-w-md lg:mx-0">
              <div
                className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-teal/15 via-transparent to-transparent"
                aria-hidden="true"
              />
              <ProductMockPanel />
            </Reveal>
          </div>

          {/* Trust bar */}
          <RevealGroup className="relative mx-auto mt-16 grid max-w-5xl grid-cols-2 gap-6 sm:grid-cols-4">
            {TRUST_ITEMS.map((item) => (
              <RevealItem key={item.key}>
                <div className="flex h-full flex-col items-center gap-2 rounded-2xl border border-border bg-card/80 px-4 py-5 text-center shadow-sm backdrop-blur transition-brand hover:-translate-y-1 hover:shadow-md">
                  <item.icon className="h-6 w-6 text-forest" aria-hidden="true" />
                  <span className="text-xs font-medium text-muted-foreground sm:text-sm">
                    {t(`trust.${item.key}`)}
                  </span>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </section>

        {/* Services */}
        <section id="services" className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <Reveal className="mx-auto max-w-2xl text-center">
              <h2 className="font-heading text-2xl font-bold text-navy dark:text-white sm:text-3xl">
                {t("services.heading")}
              </h2>
              <p className="mt-3 text-muted-foreground">{t("services.subheading")}</p>
            </Reveal>
            <RevealGroup className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" stagger={0.1}>
              {SERVICES.map((service) => {
                const accent = accentMap[service.accent];
                return (
                  <RevealItem key={service.key}>
                    <Card className="h-full rounded-2xl border-border shadow-sm transition-brand hover:-translate-y-1 hover:shadow-lg">
                      <CardContent className="flex h-full flex-col gap-4 p-6">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ring-1 ${accent.bg} ${accent.ring}`}>
                          <service.icon className={`h-6 w-6 ${accent.text}`} aria-hidden="true" />
                        </div>
                        <h3 className="font-heading text-xl font-semibold text-navy dark:text-white">
                          {t(`services.${service.key}.title`)}
                        </h3>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {t(`services.${service.key}.desc`)}
                        </p>
                        <ul className="flex flex-col gap-2 border-t border-border pt-4">
                          {service.features.map((f) => (
                            <li key={f} className="flex items-start gap-2 text-xs text-foreground/80 sm:text-sm">
                              <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${accent.text}`} aria-hidden="true" />
                              {f}
                            </li>
                          ))}
                        </ul>
                        <p className={`mt-auto font-mono text-sm font-semibold ${accent.text}`}>
                          {pricingVisible
                            ? `${plans[service.planKey].period === "filing" ? "" : "from "}${formatPricePeriod(plans[service.planKey], "short")}`
                            : "Pricing coming soon"}
                        </p>
                      </CardContent>
                    </Card>
                  </RevealItem>
                );
              })}
            </RevealGroup>
          </div>
        </section>

        {/* How it works */}
        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <Reveal className="mx-auto max-w-2xl text-center">
              <h2 className="font-heading text-2xl font-bold text-navy dark:text-white sm:text-3xl">
                {t("howItWorks.heading")}
              </h2>
            </Reveal>
            <RevealGroup className="relative mt-14 grid grid-cols-1 gap-10 sm:grid-cols-3" stagger={0.12}>
              <div
                className="pointer-events-none absolute top-8 left-[16.6%] right-[16.6%] hidden h-px bg-border sm:block"
                aria-hidden="true"
              />
              {STEPS.map((step, i) => (
                <RevealItem key={step.key} className="relative flex flex-col items-center text-center">
                  <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-brand-gradient text-white shadow-brand ring-4 ring-background">
                    <step.icon className="h-7 w-7" aria-hidden="true" />
                    <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-navy font-mono text-xs font-bold text-white ring-2 ring-background">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-semibold text-navy dark:text-white">
                    {t(`howItWorks.${step.key}.title`)}
                  </h3>
                  <p className="mt-2 max-w-xs text-sm text-muted-foreground">
                    {t(`howItWorks.${step.key}.desc`)}
                  </p>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>

        {/* Product walkthrough */}
        <section className="bg-card px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <Reveal className="mx-auto max-w-2xl text-center">
              <h2 className="font-heading text-2xl font-bold text-navy dark:text-white sm:text-3xl">
                See it in action
              </h2>
              <p className="mt-3 text-muted-foreground">
                Three real screens from the TaxCorn dashboard, not a mockup.
              </p>
            </Reveal>
            <RevealGroup className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3" stagger={0.12}>
              <RevealItem className="rounded-2xl border border-border bg-background p-4 shadow-sm">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-teal">1. Connect</p>
                <div className="rounded-xl border border-border bg-card p-4">
                  <div className="flex items-center gap-2 border-b border-border pb-3">
                    <Landmark className="h-4 w-4 text-[var(--link)]" aria-hidden="true" />
                    <span className="text-sm font-medium text-navy dark:text-white">HMRC Government Gateway</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between rounded-lg bg-forest/10 px-3 py-2.5 text-xs font-medium text-forest">
                    <span>Connection authorised</span>
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>
              </RevealItem>
              <RevealItem className="rounded-2xl border border-border bg-background p-4 shadow-sm">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[var(--link)]">2. Prepare</p>
                <div className="rounded-xl border border-border bg-card p-4 space-y-2">
                  {["Box 1: VAT on sales", "Box 4: VAT reclaimed"].map((row) => (
                    <div key={row} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs">
                      <span className="text-muted-foreground">{row}</span>
                      <span className="font-mono font-medium text-navy dark:text-white">£1,240.00</span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between rounded-lg bg-teal/10 px-3 py-2 text-xs font-semibold text-teal">
                    <span>Box 5: Due to HMRC</span>
                    <span className="font-mono">£860.00</span>
                  </div>
                </div>
              </RevealItem>
              <RevealItem className="rounded-2xl border border-border bg-background p-4 shadow-sm">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-forest">3. Submit</p>
                <div className="rounded-xl border border-border bg-card p-4 text-center">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-forest/10">
                    <Check className="h-5 w-5 text-forest" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-navy dark:text-white">Submitted to HMRC</p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">Ref: VAT-8K3J9QRT</p>
                </div>
              </RevealItem>
            </RevealGroup>
          </div>
        </section>

        {/* Security & compliance */}
        <section className="relative overflow-hidden bg-navy-gradient px-4 py-20 sm:px-6 lg:px-8">
          <SectionGlow variant="teal" />
          <div className="relative mx-auto max-w-5xl text-white">
            <Reveal className="mx-auto max-w-2xl text-center">
              <h2 className="font-heading text-2xl font-bold sm:text-3xl">Built on security, not shortcuts</h2>
              <p className="mt-3 text-white/70">
                Everything you&apos;d expect from software that talks to HMRC, and nothing you wouldn&apos;t.
              </p>
            </Reveal>
            <RevealGroup className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3" stagger={0.1}>
              {SECURITY_ITEMS.map((item) => (
                <RevealItem
                  key={item.title}
                  className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur transition-brand hover:-translate-y-1 hover:bg-white/10"
                >
                  <item.icon className="h-7 w-7 text-teal" aria-hidden="true" />
                  <h3 className="mt-4 font-heading text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">{item.desc}</p>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>

        {/* Testimonials - hidden entirely when there's nothing to show, and shown as a
            single auto-rotating quote rather than a sparse 3-column grid once there
            are fewer than 3 published. */}
        {testimonials.length > 0 && (
          <section className="bg-card px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl">
              <Reveal>
                <h2 className="text-center font-heading text-2xl font-bold text-navy dark:text-white sm:text-3xl">
                  {t("testimonials.heading")}
                </h2>
              </Reveal>
              {testimonials.length < 3 ? (
                <div className="mt-12">
                  <TestimonialCarousel items={testimonials} />
                </div>
              ) : (
                <RevealGroup className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3" stagger={0.1}>
                  {testimonials.map((item) => (
                    <RevealItem key={item.id}>
                      <Card className="h-full rounded-2xl border-border shadow-sm transition-brand hover:-translate-y-1 hover:shadow-md">
                        <CardContent className="flex h-full flex-col gap-4 p-6">
                          <div className="flex gap-0.5 text-teal">
                            {Array.from({ length: item.rating }).map((_, i) => (
                              <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
                            ))}
                          </div>
                          <p className="text-sm italic leading-relaxed text-foreground">
                            &ldquo;{item.quote}&rdquo;
                          </p>
                          <div className="mt-auto">
                            <p className="text-sm font-semibold text-navy dark:text-white">{item.name}</p>
                            <p className="text-xs text-muted-foreground">{item.role}</p>
                          </div>
                        </CardContent>
                      </Card>
                    </RevealItem>
                  ))}
                </RevealGroup>
              )}
            </div>
          </section>
        )}

        {/* FAQ */}
        <section className="bg-card px-4 py-20 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-3xl">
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
          </Reveal>
        </section>

        {/* CTA banner */}
        <section className="px-4 py-16 sm:px-6 lg:px-8">
          <Reveal className="relative mx-auto flex max-w-4xl flex-col items-center overflow-hidden rounded-2xl bg-navy-gradient px-6 py-14 text-center shadow-lg">
            <div
              className="pointer-events-none absolute -top-16 -left-16 h-64 w-64 rounded-full bg-teal/20 blur-3xl"
              aria-hidden="true"
            />
            <h2 className="relative font-heading text-2xl font-bold text-white sm:text-3xl">
              {t("cta.title")}
            </h2>
            <p className="relative mt-3 max-w-xl text-white/70">{t("cta.subtitle")}</p>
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
