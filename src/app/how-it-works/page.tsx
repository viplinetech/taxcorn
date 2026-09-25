import Link from "next/link";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import {
  UserPlus,
  Link2,
  PenSquare,
  ShieldCheck,
  Send,
  Lock,
  KeyRound,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import { PublicHeader } from "@/components/shared/public-header";
import { PublicFooter } from "@/components/shared/public-footer";
import { DeadlineCountdown } from "@/components/shared/deadline-countdown";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Reveal, RevealGroup, RevealItem } from "@/components/shared/reveal";
import { SectionGlow } from "@/components/shared/section-glow";
import { getSiteSettings } from "@/lib/site-settings";

export const metadata: Metadata = {
  title: "How It Works | TaxCorn",
  description:
    "See exactly how TaxCorn works: create an account, connect HMRC securely, prepare your return, review it, then submit, all in five simple steps.",
};

const STEPS = [
  { icon: UserPlus, key: "create" },
  { icon: Link2, key: "connect" },
  { icon: PenSquare, key: "prepare" },
  { icon: ShieldCheck, key: "review" },
  { icon: Send, key: "submit" },
] as const;

const SECURITY_ITEMS = [
  { icon: KeyRound, key: "oauth" },
  { icon: Lock, key: "encryption" },
  { icon: EyeOff, key: "noSell" },
] as const;

// Fallback if the admin-managed calendar is somehow missing from the database.
const FALLBACK_CALENDAR = [
  { key: "q1", due: "2025-08-05" },
  { key: "q2", due: "2025-11-05" },
  { key: "q3", due: "2026-02-05" },
  { key: "q4", due: "2026-05-05" },
];

export default async function HowItWorksPage() {
  const t = await getTranslations("howItWorksPage");
  const { mtdCalendar } = await getSiteSettings();
  const quarters = mtdCalendar?.quarters?.length
    ? mtdCalendar.quarters.map((q) => ({ key: q.key, due: q.due }))
    : FALLBACK_CALENDAR;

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
            <p className="mt-4 text-lg text-muted-foreground">
              {t("hero.subtitle")}
            </p>
          </Reveal>

          <div className="relative mx-auto mt-16 max-w-3xl">
            <RevealGroup as="ol" className="flex flex-col gap-8" stagger={0.1}>
              {STEPS.map((step, i) => (
                <RevealItem as="li" key={step.key} className="flex gap-5">
                  <div className="flex flex-col items-center">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy font-mono text-lg font-bold text-white">
                      {i + 1}
                    </div>
                    {i < STEPS.length - 1 && (
                      <div className="mt-2 w-px flex-1 bg-border" />
                    )}
                  </div>
                  <Card className="mb-2 flex-1 rounded-2xl border-border shadow-sm transition-brand hover:-translate-y-0.5 hover:shadow-md">
                    <CardContent className="flex items-start gap-4 p-5">
                      <step.icon
                        className="mt-1 h-6 w-6 shrink-0 text-teal"
                        aria-hidden="true"
                      />
                      <div>
                        <h2 className="font-heading text-lg font-semibold text-navy dark:text-white">
                          {t(`steps.${step.key}.title`)}
                        </h2>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                          {t(`steps.${step.key}.desc`)}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>

        {/* Security */}
        <section className="relative overflow-hidden bg-navy-gradient px-4 py-20 sm:px-6 lg:px-8">
          <div
            className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-teal/15 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative mx-auto max-w-5xl text-white">
            <Reveal className="mx-auto max-w-2xl text-center">
              <h2 className="font-heading text-2xl font-bold sm:text-3xl">
                {t("security.heading")}
              </h2>
              <p className="mt-3 text-white/70">
                {t("security.subtitle")}
              </p>
            </Reveal>
            <RevealGroup className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3" stagger={0.1}>
              {SECURITY_ITEMS.map((item) => (
                <RevealItem
                  key={item.key}
                  className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur transition-brand hover:-translate-y-1 hover:bg-white/10"
                >
                  <item.icon
                    className="h-7 w-7 text-teal"
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 font-heading text-lg font-semibold">
                    {t(`security.${item.key}.title`)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">
                    {t(`security.${item.key}.desc`)}
                  </p>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>

        {/* MTD calendar */}
        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-3xl">
            <div className="text-center">
              <h2 className="font-heading text-2xl font-bold text-navy dark:text-white sm:text-3xl">
                {t("calendar.heading")}
              </h2>
              <p className="mt-3 text-muted-foreground">
                {t("calendar.subtitle")}
              </p>
            </div>
            <div className="mt-10 flex flex-col gap-4">
              {quarters.map((item) => (
                <DeadlineCountdown
                  key={item.key}
                  title={t(`calendar.${item.key}`)}
                  dueDate={item.due}
                  href="/register"
                />
              ))}
            </div>
          </Reveal>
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
