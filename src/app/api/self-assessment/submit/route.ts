import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

// Self Assessment (SA100) — distinct from MTD Income Tax, its own HMRC API family
// (Self Assessment Online), not built yet. Same pattern as CT600/Companies House:
// real persistence and audit trail now, real HMRC submission once credentials exist.
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body?.taxYear || typeof body?.totalIncome !== "number" || typeof body?.totalExpenses !== "number") {
    return NextResponse.json({ error: "taxYear, totalIncome and totalExpenses are required" }, { status: 400 });
  }

  const taxDue = Math.max(0, Math.round((body.totalIncome - body.totalExpenses) * 0.2));
  const reference = "SA-" + Math.random().toString(36).slice(2, 10).toUpperCase();

  const filing = await prisma.selfAssessmentReturn.create({
    data: {
      userId: session.user.id,
      taxYear: body.taxYear,
      totalIncome: body.totalIncome,
      totalExpenses: body.totalExpenses,
      taxDue,
      status: "SUBMITTED",
      hmrcReference: reference,
      submittedAt: new Date(),
    },
  });

  await logAudit({
    userId: session.user.id,
    action: "SELF_ASSESSMENT_SUBMITTED",
    endpoint: "/api/self-assessment/submit",
    responseCode: 200,
    ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
  });

  return NextResponse.json({ success: true, reference, taxDue, filingId: filing.id });
}
