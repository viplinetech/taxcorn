import Link from "next/link";
import { getServerSession } from "next-auth";
import { Receipt, Download } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge, type Status } from "@/components/shared/status-badge";
import { DeadlineCountdown } from "@/components/shared/deadline-countdown";
import { EmptyState } from "@/components/shared/empty-state";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, formatCurrency } from "@/lib/format";

const OBLIGATION_STATUS_LABEL: Record<string, Status> = {
  OPEN: "Open",
  SUBMITTED: "Submitted",
  OVERDUE: "Overdue",
  DRAFT: "Draft Saved",
};

const RETURN_STATUS_LABEL: Record<string, Status> = {
  DRAFT: "Draft Saved",
  SUBMITTED: "Submitted",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  PROCESSING: "Processing",
};

function periodLabel(from: Date, to: Date) {
  const fmt = (d: Date) => d.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
  return `${fmt(from)} – ${fmt(to)}`;
}

function actionFor(status: string) {
  if (status === "OPEN" || status === "OVERDUE") return "Start Return";
  if (status === "DRAFT") return "Continue Draft";
  return "View Submitted";
}

export default async function VATReturnsPage() {
  const session = await getServerSession(authOptions);
  const userId = session!.user.id;

  const [obligations, returns] = await Promise.all([
    prisma.vATObligation.findMany({ where: { userId }, orderBy: { dueDate: "asc" } }),
    prisma.vATReturn.findMany({
      where: { userId, status: { not: "DRAFT" } },
      orderBy: { submittedAt: "desc" },
      include: { vatObligation: true },
    }),
  ]);

  const nextOpen = obligations.find((o) => o.status !== "SUBMITTED");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">VAT Returns</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View your VAT obligations and submit your returns directly to HMRC.
        </p>
      </div>

      {nextOpen && (
        <DeadlineCountdown
          title={`VAT Return: ${periodLabel(nextOpen.periodFrom, nextOpen.periodTo)}`}
          dueDate={nextOpen.dueDate.toISOString()}
          href={`/dashboard/vat/${nextOpen.periodKey}`}
        />
      )}

      <Card className="rounded-2xl p-5 shadow-sm">
        <h2 className="font-heading text-lg font-semibold mb-4">Obligations</h2>
        {obligations.length === 0 ? (
          <EmptyState
            icon={Receipt}
            headline="No VAT returns yet"
            subtext="Your VAT obligations will appear here once your HMRC account is connected."
            ctaLabel="Connect HMRC Account"
            ctaHref="/dashboard/connect-hmrc"
          />
        ) : (
          <>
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
                  {obligations.map((o) => (
                    <tr key={o.periodKey} className="border-b border-border last:border-0">
                      <td className="py-3.5 pr-3">{periodLabel(o.periodFrom, o.periodTo)}</td>
                      <td className="py-3.5 pr-3 font-mono">{formatDate(o.dueDate)}</td>
                      <td className="py-3.5 pr-3">
                        <StatusBadge status={OBLIGATION_STATUS_LABEL[o.status] ?? "Open"} />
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
            <div className="sm:hidden space-y-3">
              {obligations.map((o) => (
                <div key={o.periodKey} className="rounded-xl border border-border p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium">{periodLabel(o.periodFrom, o.periodTo)}</p>
                    <StatusBadge status={OBLIGATION_STATUS_LABEL[o.status] ?? "Open"} />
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
        {returns.length === 0 ? (
          <EmptyState
            icon={Download}
            headline="No filings submitted yet"
            subtext="Once you submit a VAT return, it will appear here with your HMRC reference and receipt."
          />
        ) : (
          <div className="space-y-3">
            {returns.map((f) => (
              <div
                key={f.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium">{periodLabel(f.vatObligation.periodFrom, f.vatObligation.periodTo)}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Submitted {f.submittedAt ? formatDate(f.submittedAt) : "—"}
                    {f.hmrcReference && (
                      <>
                        {" · Ref "}
                        <span className="font-mono">{f.hmrcReference}</span>
                      </>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-medium">{formatCurrency(Number(f.box5))}</span>
                  <StatusBadge status={RETURN_STATUS_LABEL[f.status] ?? "Draft Saved"} />
                  {f.receiptUrl && (
                    <Button variant="outline" size="sm" className="min-h-[40px] gap-1.5" asChild>
                      <a href={f.receiptUrl} target="_blank" rel="noreferrer">
                        <Download className="h-3.5 w-3.5" /> Receipt
                      </a>
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
