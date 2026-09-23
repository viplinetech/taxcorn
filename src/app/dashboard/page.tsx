import Link from "next/link";
import {
  CalendarClock,
  FileCheck2,
  Layers,
  ShieldCheck,
  Receipt,
  FileText,
  Building2,
  ArrowRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HMRCConnectionBanner } from "@/components/shared/hmrc-connection-banner";
import { OnboardingChecklist } from "@/components/shared/onboarding-checklist";
import { DeadlineCountdown } from "@/components/shared/deadline-countdown";
import {
  mockUser,
  upcomingDeadlines,
  recentActivity,
  mtdTip,
  relativeTime,
  daysUntil,
} from "@/lib/mock-data";

export default function DashboardHomePage() {
  const nextDeadline = upcomingDeadlines[0];
  const daysToNext = daysUntil(nextDeadline.dueDate);

  const stats = [
    {
      label: "Next Filing Due",
      value: daysToNext < 0 ? `${Math.abs(daysToNext)}d overdue` : `${daysToNext}d`,
      sub: nextDeadline.title,
      icon: CalendarClock,
    },
    { label: "Filings Completed", value: "4", sub: "All time", icon: FileCheck2 },
    { label: "Active Services", value: "2", sub: "VAT · Income Tax", icon: Layers },
    { label: "Account Status", value: mockUser.accountStatus, sub: mockUser.plan, icon: ShieldCheck },
  ];

  return (
    <div className="space-y-6">
      <HMRCConnectionBanner />

      <div className="relative overflow-hidden rounded-2xl bg-navy-gradient px-6 py-7 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[var(--teal)]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/4 h-56 w-56 rounded-full bg-[var(--emerald)]/10 blur-3xl" />
        <h1 className="relative font-heading text-2xl md:text-3xl font-bold">
          Good morning, {mockUser.firstName}. Let's get your taxes filed in minutes
        </h1>
        <p className="relative mt-2 text-sm md:text-base text-white/70">
          Here&apos;s what needs your attention today.
        </p>
      </div>

      <OnboardingChecklist />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="rounded-2xl p-4 shadow-sm transition-brand hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center gap-2 text-muted-foreground">
              <s.icon className="h-4 w-4 text-[var(--teal)]" />
              <span className="text-xs font-medium">{s.label}</span>
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold text-foreground">{s.value}</p>
            <p className="mt-0.5 text-xs text-muted-foreground truncate">{s.sub}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="rounded-2xl p-5 shadow-sm lg:col-span-2">
          <h2 className="font-heading text-lg font-semibold mb-3">Upcoming Deadlines</h2>
          <div className="space-y-3">
            {upcomingDeadlines.slice(0, 3).map((d) => (
              <DeadlineCountdown key={d.id} title={d.title} dueDate={d.dueDate} href={d.href} />
            ))}
          </div>
        </Card>

        <Card className="rounded-2xl p-5 shadow-sm">
          <h2 className="font-heading text-lg font-semibold mb-3">MTD News &amp; Tips</h2>
          <div className="rounded-xl border border-border p-4">
            <span className="text-xs font-medium text-[var(--teal)]">{mtdTip.category}</span>
            <h3 className="mt-1 font-heading text-base font-semibold leading-snug">{mtdTip.title}</h3>
            <p className="mt-1.5 text-xs text-muted-foreground line-clamp-3">{mtdTip.excerpt}</p>
            <Link
              href={mtdTip.href}
              className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-[var(--teal)] hover:underline"
            >
              Read more <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Card>
      </div>

      <Card className="rounded-2xl p-5 shadow-sm">
        <h2 className="font-heading text-lg font-semibold mb-3">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Button asChild className="min-h-[48px] justify-start gap-2 rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105">
            <Link href="/dashboard/vat"><Receipt className="h-4 w-4" /> Start VAT Return</Link>
          </Button>
          <Button asChild className="min-h-[48px] justify-start gap-2 rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105">
            <Link href="/dashboard/income-tax"><FileText className="h-4 w-4" /> Start Self Assessment</Link>
          </Button>
          <Button asChild className="min-h-[48px] justify-start gap-2 rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105">
            <Link href="/dashboard/corporation-tax"><Building2 className="h-4 w-4" /> Start CT600</Link>
          </Button>
        </div>
      </Card>

      <Card className="rounded-2xl p-5 shadow-sm">
        <h2 className="font-heading text-lg font-semibold mb-3">Recent Activity</h2>
        <ul className="space-y-3">
          {recentActivity.slice(0, 5).map((a) => (
            <li key={a.id} className="flex items-start gap-3 text-sm">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-gradient" />
              <span className="flex-1">{a.text}</span>
              <span className="shrink-0 text-xs text-muted-foreground whitespace-nowrap">
                {relativeTime(a.timestamp)}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
