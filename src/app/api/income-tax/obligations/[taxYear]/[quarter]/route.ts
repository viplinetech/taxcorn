import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ taxYear: string; quarter: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { taxYear, quarter } = await params;
  const quarterNum = parseInt(quarter.replace(/\D/g, ""), 10);
  if (!quarterNum || quarterNum < 1 || quarterNum > 4) {
    return NextResponse.json({ error: "Invalid quarter" }, { status: 400 });
  }

  const obligation = await prisma.incomeTaxObligation.findFirst({
    where: { taxYear, quarter: quarterNum, userId: session.user.id },
  });
  if (!obligation) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ obligation });
}
