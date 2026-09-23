import Link from "next/link";
import { Briefcase, Home, Coins, FileCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { incomeTaxQuarters, formatDate, formatCurrency } from "@/lib/mock-data";

export default function IncomeTaxPage() {
  const taxYear = "2026-27";

  function actionFor(status: string) {
    if (status === "Overdue" || status === "Open") return "Start Update";
    return "Continue";
  }

  const incomeSources = [
    { title: "Self-employment income", icon: Briefcase, ytd: 38250 },
    { title: "Property income", icon: Home, ytd: 12400 },
    { title: "Other income", icon: Coins, ytd: 850 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">Income Tax: Self Assessment</h1>
        <p className="mt-1 text-sm text-muted-foreground">2025–26 Tax Year</p>
      </div>

      <Card className="rounded-2xl p-5 shadow-sm">
        <h2 className="font-heading text-lg font-semibold mb-4">MTD Quarterly Updates</h2>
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
              {incomeTaxQuarters.map((q) => (
                <tr key={q.quarter} className="border-b border-border last:border-0">
                  <td className="py-3.5 pr-3 font-medium">{q.quarter}</td>
                  <td className="py-3.5 pr-3">{q.periodLabel}</td>
                  <td className="py-3.5 pr-3 font-mono">{formatDate(q.dueDate)}</td>
                  <td className="py-3.5 pr-3">
                    <StatusBadge status={q.status} />
                  </td>
                  <td className="py-3.5 text-right">
                    <Button asChild size="sm" className="min-h-[40px] rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105">
                      <Link href={`/dashboard/income-tax/${taxYear}/${q.quarter}`}>{actionFor(q.status)}</Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="sm:hidden space-y-3">
          {incomeTaxQuarters.map((q) => (
            <div key={q.quarter} className="rounded-xl border border-border p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium">{q.quarter}: {q.periodLabel}</p>
                <StatusBadge status={q.status} />
              </div>
              <p className="mt-1 text-xs text-muted-foreground font-mono">Due {formatDate(q.dueDate)}</p>
              <Button asChild size="sm" className="mt-3 min-h-[44px] w-full rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105">
                <Link href={`/dashboard/income-tax/${taxYear}/${q.quarter}`}>{actionFor(q.status)}</Link>
              </Button>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5 border-[var(--teal)]/40 bg-[var(--teal)]/5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--teal)]/20">
              <FileCheck className="h-5 w-5 text-[var(--navy)]" />
            </span>
            <div>
              <h2 className="font-heading text-base font-semibold">Final Declaration</h2>
              <p className="text-sm text-muted-foreground">Due: 31 Jan 2027</p>
            </div>
          </div>
          <Button asChild className="min-h-[48px] rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105">
            <Link href={`/dashboard/income-tax/${taxYear}/final`}>Start Final Declaration</Link>
          </Button>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        {incomeSources.map((s) => (
          <Card key={s.title} className="rounded-2xl p-4 shadow-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <s.icon className="h-4 w-4" />
              <span className="text-xs font-medium">{s.title}</span>
            </div>
            <p className="mt-2 font-mono text-xl font-semibold text-foreground">{formatCurrency(s.ytd)}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Year to date</p>
          </Card>
        ))}
      </div>

      <Card className="rounded-2xl p-5 shadow-sm">
        <h2 className="font-heading text-lg font-semibold mb-3">Year-to-Date Summary</h2>
        <div className="grid gap-4 sm:grid-cols-3 text-sm">
          <div>
            <p className="text-muted-foreground">Total income</p>
            <p className="font-mono text-lg font-semibold mt-1">{formatCurrency(51500)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Total expenses</p>
            <p className="font-mono text-lg font-semibold mt-1">{formatCurrency(14320)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Estimated profit</p>
            <p className="font-mono text-lg font-semibold mt-1 text-[var(--forest)]">{formatCurrency(37180)}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
