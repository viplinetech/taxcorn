import Link from "next/link";
import { getServerSession } from "next-auth";
import { Briefcase, FileCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge, type Status } from "@/components/shared/status-badge";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, formatCurrency } from "@/lib/format";

const OBLIGATION_STATUS_LABEL: Record<string, Status> = {
  OPEN: "Open",
  SUBMITTED: "Submitted",
  OVERDUE: "Overdue",
  DRAFT: "Draft Saved",
};

function periodLabel(from: Date, to: Date) {
  const fmt = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return `${fmt(from)} – ${fmt(to)}`;
}

function actionFor(status: string) {
  if (status === "OVERDUE" || status === "OPEN") return "Start Update";
  return "Continue";
}

export default async function IncomeTaxPage() {
  const session = await getServerSession(authOptions);
  const userId = session!.user.id;

  const [obligations, submissions] = await Promise.all([
    prisma.incomeTaxObligation.findMany({ where: { userId }, orderBy: { dueDate: "asc" } }),
    prisma.incomeTaxSubmission.findMany({ where: { userId } }),
  ]);

  const taxYear = obligations[0]?.taxYear ?? new Date().getFullYear() + "-" + String(new Date().getFullYear() + 1).slice(-2);

  const totalIncome = submissions.reduce((sum, s) => sum + Number(s.totalIncome), 0);
  const totalExpenses = submissions.reduce((sum, s) => sum + Number(s.totalExpenses), 0);
  const estimatedProfit = totalIncome - totalExpenses;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">Income Tax: Self Assessment</h1>
        <p className="mt-1 text-sm text-muted-foreground">{taxYear} Tax Year</p>
      </div>

      <Card className="rounded-2xl p-5 shadow-sm">
        <h2 className="font-heading text-lg font-semibold mb-4">MTD Quarterly Updates</h2>
        {obligations.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Your quarterly update obligations will appear here once your HMRC account is connected.
          </p>
        ) : (
          <>
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground">
                    <th className="pb-2 font-medium">Quarter</th>
                    <th className="pb-2 font-medium">Period</th>
                    <th className="pb-2 font-medium">Due Date</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {obligations.map((o) => (
                    <tr key={o.id} className="border-b border-border last:border-0">
                      <td className="py-3.5 pr-3 font-medium">Q{o.quarter}</td>
                      <td className="py-3.5 pr-3">{periodLabel(o.periodFrom, o.periodTo)}</td>
                      <td className="py-3.5 pr-3 font-mono">{formatDate(o.dueDate)}</td>
                      <td className="py-3.5 pr-3">
                        <StatusBadge status={OBLIGATION_STATUS_LABEL[o.status] ?? "Open"} />
                      </td>
                      <td className="py-3.5 text-right">
                        <Button asChild size="sm" className="min-h-[40px] rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105">
                          <Link href={`/dashboard/income-tax/${o.taxYear}/${o.quarter}`}>{actionFor(o.status)}</Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="sm:hidden space-y-3">
              {obligations.map((o) => (
                <div key={o.id} className="rounded-xl border border-border p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium">Q{o.quarter}: {periodLabel(o.periodFrom, o.periodTo)}</p>
                    <StatusBadge status={OBLIGATION_STATUS_LABEL[o.status] ?? "Open"} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground font-mono">Due {formatDate(o.dueDate)}</p>
                  <Button asChild size="sm" className="mt-3 min-h-[44px] w-full rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105">
                    <Link href={`/dashboard/income-tax/${o.taxYear}/${o.quarter}`}>{actionFor(o.status)}</Link>
                  </Button>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      <Card className="p-5 border-[var(--teal)]/40 bg-[var(--teal)]/5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--teal)]/20">
              <FileCheck className="h-5 w-5 text-[var(--navy)]" />
            </span>
            <div>
              <h2 className="font-heading text-base font-semibold">Final Declaration</h2>
              <p className="text-sm text-muted-foreground">Due 31 January after the tax year ends</p>
            </div>
          </div>
          <Button asChild className="min-h-[48px] rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105">
            <Link href={`/dashboard/income-tax/${taxYear}/final`}>Start Final Declaration</Link>
          </Button>
        </div>
      </Card>

      <Card className="rounded-2xl p-5 shadow-sm">
        <h2 className="font-heading text-lg font-semibold mb-3 flex items-center gap-2">
          <Briefcase className="h-4 w-4" /> Year-to-Date Summary
        </h2>
        <p className="mb-4 text-xs text-muted-foreground">Based on your submitted quarterly updates.</p>
        <div className="grid gap-4 sm:grid-cols-3 text-sm">
          <div>
            <p className="text-muted-foreground">Total income</p>
            <p className="font-mono text-lg font-semibold mt-1">{formatCurrency(totalIncome)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Total expenses</p>
            <p className="font-mono text-lg font-semibold mt-1">{formatCurrency(totalExpenses)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Estimated profit</p>
            <p className="font-mono text-lg font-semibold mt-1 text-[var(--forest)]">{formatCurrency(estimatedProfit)}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
