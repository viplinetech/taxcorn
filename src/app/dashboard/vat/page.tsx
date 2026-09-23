"use client";

import { useState } from "react";
import Link from "next/link";
import { Receipt, Download } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { DeadlineCountdown } from "@/components/shared/deadline-countdown";
import { EmptyState } from "@/components/shared/empty-state";
import {
  vatObligations as allObligations,
  vatFilingHistory,
  daysUntil,
  formatDate,
  formatCurrency,
} from "@/lib/mock-data";

export default function VATReturnsPage() {
  // Demo toggle so this page can show the designed empty state per BRIEF section E.
  const [showEmpty, setShowEmpty] = useState(false);
  const vatObligations = showEmpty ? [] : allObligations;
  const nextOpen = allObligations.find((o) => o.status !== "Submitted");

  function actionFor(status: string) {
    if (status === "Open" || status === "Overdue") return "Start Return";
    if (status === "Draft Saved") return "Continue Draft";
    return "View Submitted";
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">VAT Returns</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View your VAT obligations and submit your returns directly to HMRC.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setShowEmpty((v) => !v)}>
          Toggle empty state (demo)
        </Button>
      </div>

      {nextOpen && !showEmpty && (
        <DeadlineCountdown
          title={`VAT Return: ${nextOpen.periodLabel}`}
          dueDate={nextOpen.dueDate}
          href={`/dashboard/vat/${nextOpen.periodKey}`}
        />
      )}

      <Card className="rounded-2xl p-5 shadow-sm">
        <h2 className="font-heading text-lg font-semibold mb-4">Obligations</h2>
        {vatObligations.length === 0 ? (
          <EmptyState
            icon={Receipt}
            headline="No VAT returns yet"
            subtext="Your VAT obligations will appear here once your HMRC account is connected."
            ctaLabel="Connect HMRC Account"
            ctaHref="/dashboard/connect-hmrc"
          />
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground">
                    <th className="pb-2 font-medium">Period</th>
                    <th className="pb-2 font-medium">Due Date</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {vatObligations.map((o) => (
                    <tr key={o.periodKey} className="border-b border-border last:border-0">
                      <td className="py-3.5 pr-3">{o.periodLabel}</td>
                      <td className="py-3.5 pr-3 font-mono">{formatDate(o.dueDate)}</td>
                      <td className="py-3.5 pr-3">
                        <StatusBadge status={o.status} />
                      </td>
                      <td className="py-3.5 text-right">
                        <Button asChild size="sm" className="min-h-[40px] rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105">
                          <Link href={`/dashboard/vat/${o.periodKey}`}>{actionFor(o.status)}</Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Mobile cards */}
            <div className="sm:hidden space-y-3">
              {vatObligations.map((o) => (
                <div key={o.periodKey} className="rounded-xl border border-border p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium">{o.periodLabel}</p>
                    <StatusBadge status={o.status} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground font-mono">Due {formatDate(o.dueDate)}</p>
                  <Button asChild size="sm" className="mt-3 min-h-[44px] w-full rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105">
                    <Link href={`/dashboard/vat/${o.periodKey}`}>{actionFor(o.status)}</Link>
                  </Button>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      <Card className="rounded-2xl p-5 shadow-sm">
        <h2 className="font-heading text-lg font-semibold mb-4">Filing History</h2>
        {vatFilingHistory.length === 0 ? (
          <EmptyState
            icon={Download}
            headline="No filings submitted yet"
            subtext="Once you submit a VAT return, it will appear here with your HMRC reference and receipt."
          />
        ) : (
          <div className="space-y-3">
            {vatFilingHistory.map((f) => (
              <div
                key={f.periodKey}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium">{f.periodLabel}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Submitted {formatDate(f.submittedDate)} · Ref{" "}
                    <span className="font-mono">{f.hmrcReference}</span>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-medium">{formatCurrency(f.amount)}</span>
                  <StatusBadge status={f.status} />
                  <Button variant="outline" size="sm" className="min-h-[40px] gap-1.5">
                    <Download className="h-3.5 w-3.5" /> Receipt
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
