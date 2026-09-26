import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

/**
 * Files a Confirmation Statement to Companies House for the signed-in user's company.
 * Companies House has its own separate API (REST + API key, not OAuth like HMRC's
 * MTD APIs) - real integration needs a registered Companies House API key, which this
 * app doesn't have configured yet, so this generates a mock reference the same way
 * the VAT/CT600 submit flows already do pending real HMRC credentials. The persistence
 * (a real CompaniesHouseFiling row, a real audit trail) is real; the external call isn't.
 */
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body?.companyNumber) {
    return NextResponse.json({ error: "companyNumber is required" }, { status: 400 });
  }

  const reference = "CH-" + Math.random().toString(36).slice(2, 10).toUpperCase();

  const filing = await prisma.companiesHouseFiling.create({
    data: {
      userId: session.user.id,
      companyNumber: body.companyNumber,
      status: "SUBMITTED",
      reference,
      submittedAt: new Date(),
    },
  });

  await logAudit({
    userId: session.user.id,
    action: "COMPANIES_HOUSE_CONFIRMATION_STATEMENT_FILED",
    endpoint: "/api/companies-house/confirmation-statement",
    responseCode: 200,
    ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
  });

  return NextResponse.json({ success: true, reference, filingId: filing.id });
}
