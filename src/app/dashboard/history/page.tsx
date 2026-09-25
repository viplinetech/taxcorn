import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { HistoryFilter, type FilingRow } from "./history-filter";
import type { Status } from "@/components/shared/status-badge";

const STATUS_LABEL: Record<string, Status> = {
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

export default async function FilingHistoryPage() {
  const session = await getServerSession(authOptions);
  const userId = session!.user.id;

  const [vatReturns, incomeTaxSubmissions, selfAssessmentReturns, ct600Filings] = await Promise.all([
    prisma.vATReturn.findMany({
      where: { userId, status: { not: "DRAFT" } },
      include: { vatObligation: true },
    }),
    prisma.incomeTaxSubmission.findMany({ where: { userId, status: { not: "DRAFT" } } }),
    prisma.selfAssessmentReturn.findMany({ where: { userId, status: { not: "DRAFT" } } }),
    prisma.cT600Filing.findMany({ where: { userId, status: { not: "DRAFT" } } }),
  ]);

  const rows: FilingRow[] = [
    ...vatReturns.map((f): FilingRow => ({
      id: f.id,
      type: "VAT",
      period: periodLabel(f.vatObligation.periodFrom, f.vatObligation.periodTo),
      status: STATUS_LABEL[f.status] ?? "Submitted",
      hmrcReference: f.hmrcReference,
      date: (f.submittedAt ?? f.vatObligation.periodTo).toISOString(),
      receiptUrl: f.receiptUrl,
    })),
    ...incomeTaxSubmissions.map((f): FilingRow => ({
      id: f.id,
      type: "Income Tax",
      period: `Q${f.quarter} ${f.taxYear}`,
      status: STATUS_LABEL[f.status] ?? "Submitted",
      hmrcReference: f.hmrcReference,
      date: (f.submittedAt ?? new Date()).toISOString(),
      receiptUrl: null,
    })),
    ...selfAssessmentReturns.map((f): FilingRow => ({
      id: f.id,
      type: "Self Assessment",
      period: f.taxYear,
      status: STATUS_LABEL[f.status] ?? "Submitted",
      hmrcReference: f.hmrcReference,
      date: (f.submittedAt ?? new Date()).toISOString(),
      receiptUrl: null,
    })),
    ...ct600Filings.map((f): FilingRow => ({
      id: f.id,
      type: "Corporation Tax",
      period: periodLabel(f.accountingPeriodFrom, f.accountingPeriodTo),
      status: STATUS_LABEL[f.status] ?? "Submitted",
      hmrcReference: f.hmrcReference,
      date: (f.submittedAt ?? f.accountingPeriodTo).toISOString(),
      receiptUrl: null,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">Filing History</h1>
        <p className="mt-1 text-sm text-muted-foreground">A record of everything you&apos;ve saved and submitted.</p>
      </div>

      <HistoryFilter rows={rows} />
    </div>
  );
}
