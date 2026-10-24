import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

// Companies House filing needs a registered presenter ID and authentication code
// (its own software-filing service, not OAuth). Until those exist this saves the
// filing as a DRAFT with no reference rather than inventing one.
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body?.companyNumber) {
    return NextResponse.json({ error: "companyNumber is required" }, { status: 400 });
  }

  const filing = await prisma.companiesHouseFiling.create({
    data: {
      userId: session.user.id,
      companyNumber: body.companyNumber,
      status: "DRAFT",
    },
  });

  await logAudit({
    userId: session.user.id,
    action: "COMPANIES_HOUSE_CONFIRMATION_STATEMENT_SAVED",
    endpoint: "/api/companies-house/confirmation-statement",
    responseCode: 200,
    ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
  });

  return NextResponse.json({ success: true, submitted: false, reference: null, filingId: filing.id });
}
