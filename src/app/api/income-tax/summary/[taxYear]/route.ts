import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ taxYear: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { taxYear } = await params;
  const submissions = await prisma.incomeTaxSubmission.findMany({
    where: { taxYear, userId: session.user.id, status: "SUBMITTED" },
    orderBy: { quarter: "asc" },
    select: { quarter: true, totalIncome: true, totalExpenses: true, netProfit: true },
  });

  const combinedProfit = submissions.reduce((sum, s) => sum + Number(s.netProfit), 0);

  return NextResponse.json({
    quarters: submissions.map((s) => ({
      quarter: s.quarter,
      totalIncome: Number(s.totalIncome),
      totalExpenses: Number(s.totalExpenses),
      netProfit: Number(s.netProfit),
    })),
    combinedProfit,
  });
}
