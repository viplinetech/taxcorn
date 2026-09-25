import Link from "next/link";
import { getServerSession } from "next-auth";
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
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { relativeTime, daysUntil } from "@/lib/format";

const PLAN_LABEL: Record<string, string> = {
  FREE: "Free",
  VAT_ONLY: "VAT only",
  INCOME_TAX_ONLY: "Income Tax only",
  BUNDLE: "VAT + Income Tax Bundle",
  CT600: "Corporation Tax",
};

const ACTIVITY_LABEL: Record<string, string> = {
  LOGIN_SUCCESS: "Signed in",
  LOGIN_FAILED: "Failed sign-in attempt",
  PASSWORD_CHANGED: "Password changed",
  USER_REGISTERED: "Account created",
  VAT_RETURN_SUBMITTED: "VAT return saved",
  INCOME_TAX_QUARTER_SUBMITTED: "Income Tax quarterly update saved",
  SELF_ASSESSMENT_SUBMITTED: "Self Assessment saved",
  COMPANIES_HOUSE_CONFIRMATION_STATEMENT_FILED: "Confirmation Statement filed with Companies House",
  HMRC_CONNECTED: "HMRC account connected",
  HMRC_CONNECTION_DISCONNECTED: "HMRC account disconnected",
};

export default async function DashboardHomePage() {
  const session = await getServerSession(authOptions);
  const userId = session!.user.id;

  const [
    user,
    subscription,
    hmrcConnection,
    vatObligations,
    incomeTaxObligations,
    vatReturnCount,
    incomeTaxCount,
    selfAssessmentCount,
    ct600Count,
    latestPost,
    recentAudit,
  ] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { name: true, email: true, businessName: true, utrNumber: true } }),
    prisma.subscription.findFirst({ where: { userId }, orderBy: { createdAt: "desc" } }),
    prisma.hMRCConnection.findUnique({ where: { userId } }),
    prisma.vATObligation.findMany({ where: { userId, status: { in: ["OPEN", "OVERDUE"] } }, orderBy: { dueDate: "asc" } }),
    prisma.incomeTaxObligation.findMany({ where: { userId, status: { in: ["OPEN", "OVERDUE"] } }, orderBy: { dueDate: "asc" } }),
    prisma.vATReturn.count({ where: { userId, status: { not: "DRAFT" } } }),
    prisma.incomeTaxSubmission.count({ where: { userId, status: { not: "DRAFT" } } }),
    prisma.selfAssessmentReturn.count({ where: { userId, status: { not: "DRAFT" } } }),
    prisma.cT600Filing.count({ where: { userId, status: { not: "DRAFT" } } }),
    prisma.blogPost.findFirst({ where: { status: "PUBLISHED" }, orderBy: { publishedAt: "desc" } }),
    prisma.auditLog.findMany({ where: { userId }, orderBy: { timestamp: "desc" }, take: 5 }),
  ]);

  const filingsCompleted = vatReturnCount + incomeTaxCount + selfAssessmentCount + ct600Count;

  const deadlines = [
    ...vatObligations.map((o) => ({
      id: o.id,
      title: `VAT Return due`,
      dueDate: o.dueDate.toISOString(),
      href: `/dashboard/vat/${o.periodKey}`,
    })),
    ...incomeTaxObligations.map((o) => ({
      id: o.id,
      title: `Income Tax Q${o.quarter} update due`,
      dueDate: o.dueDate.toISOString(),
      href: `/dashboard/income-tax/${o.taxYear}/${o.quarter}`,
    })),
  ].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const nextDeadline = deadlines[0];
  const daysToNext = nextDeadline ? daysUntil(nextDeadline.dueDate) : null;

  const stats = [
    {
      label: "Next Filing Due",
      value: daysToNext === null ? "—" : daysToNext < 0 ? `${Math.abs(daysToNext)}d overdue` : `${daysToNext}d`,
      sub: nextDeadline?.title ?? "No obligations due",
      icon: CalendarClock,
    },
    { label: "Filings Completed", value: String(filingsCompleted), sub: "All time", icon: FileCheck2 },
    {
      label: "HMRC Connection",
      value: hmrcConnection?.isActive ? "Connected" : "Not connected",
      sub: hmrcConnection?.isActive ? "Government Gateway linked" : "Connect to start filing",
      icon: Layers,
    },
    {
      label: "Account Status",
      value: subscription?.status === "ACTIVE" ? "Active" : subscription?.status ?? "Free",
      sub: subscription ? PLAN_LABEL[subscription.plan] ?? subscription.plan : "No active plan",
      icon: ShieldCheck,
    },
  ];

  const firstName = (user?.name ?? session!.user.name ?? session!.user.email ?? "there").split(" ")[0];

  return (
    <div className="space-y-6">
      <HMRCConnectionBanner />

      <div className="relative overflow-hidden rounded-2xl bg-navy-gradient px-6 py-7 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[var(--teal)]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/4 h-56 w-56 rounded-full bg-[var(--emerald)]/10 blur-3xl" />
        <h1 className="relative font-heading text-2xl md:text-3xl font-bold">
          Welcome back, {firstName}. Let&apos;s get your taxes filed in minutes
        </h1>
        <p className="relative mt-2 text-sm md:text-base text-white/70">
          Here&apos;s what needs your attention today.
        </p>
      </div>

      <OnboardingChecklist
        hmrcConnected={!!hmrcConnection?.isActive}
        businessDetailsComplete={!!(user?.businessName && user?.utrNumber)}
        hasFiledOnce={filingsCompleted > 0}
      />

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
          {deadlines.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No obligations due yet. Connect your HMRC account to see your real deadlines here.
            </p>
          ) : (
            <div className="space-y-3">
              {deadlines.slice(0, 3).map((d) => (
                <DeadlineCountdown key={d.id} title={d.title} dueDate={d.dueDate} href={d.href} />
              ))}
            </div>
          )}
        </Card>

        <Card className="rounded-2xl p-5 shadow-sm">
          <h2 className="font-heading text-lg font-semibold mb-3">Latest from the Blog</h2>
          {latestPost ? (
            <div className="rounded-xl border border-border p-4">
              <span className="text-xs font-medium text-[var(--teal)]">{latestPost.category}</span>
              <h3 className="mt-1 font-heading text-base font-semibold leading-snug">{latestPost.title}</h3>
              <p className="mt-1.5 text-xs text-muted-foreground line-clamp-3">{latestPost.excerpt}</p>
              <Link
                href={`/blog/${latestPost.slug}`}
                className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-[var(--teal)] hover:underline"
              >
                Read more <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No articles published yet.</p>
          )}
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
        {recentAudit.length === 0 ? (
          <p className="text-sm text-muted-foreground">No recent activity yet.</p>
        ) : (
          <ul className="space-y-3">
            {recentAudit.map((a) => (
              <li key={a.id} className="flex items-start gap-3 text-sm">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-gradient" />
                <span className="flex-1">{ACTIVITY_LABEL[a.action] ?? a.action}</span>
                <span className="shrink-0 text-xs text-muted-foreground whitespace-nowrap">
                  {relativeTime(a.timestamp.toISOString())}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
