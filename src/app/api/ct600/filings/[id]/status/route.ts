import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { pollCT600Submission } from "@/lib/ct600/govtalk-client";

// Polls HMRC once for the outcome of a submitted CT600. The poll message carries no
// credentials, so nothing sensitive is stored to make this call.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const filing = await prisma.cT600Filing.findFirst({ where: { id, userId: session.user.id } });
  if (!filing) return NextResponse.json({ error: "Filing not found." }, { status: 404 });

  if (filing.status !== "PROCESSING" || !filing.hmrcCorrelationId || !filing.hmrcPollUrl) {
    return NextResponse.json({ status: filing.status, errors: filing.hmrcErrors, reference: filing.hmrcReference });
  }

  try {
    const result = await pollCT600Submission(filing.hmrcCorrelationId, filing.hmrcPollUrl);

    if (result.state === "pending") {
      if (result.pollUrl !== filing.hmrcPollUrl) {
        await prisma.cT600Filing.update({ where: { id }, data: { hmrcPollUrl: result.pollUrl } });
      }
      return NextResponse.json({ status: "PROCESSING", pollIntervalSeconds: result.pollIntervalSeconds });
    }

    if (result.state === "accepted") {
      await prisma.cT600Filing.update({
        where: { id },
        data: { status: "ACCEPTED", hmrcReference: filing.hmrcCorrelationId },
      });
      await logAudit({
        userId: session.user.id,
        action: "CT600_ACCEPTED_BY_HMRC",
        endpoint: "/api/ct600/filings/status",
        responseCode: 200,
        ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
      });
      return NextResponse.json({ status: "ACCEPTED", reference: filing.hmrcCorrelationId, messages: result.messages });
    }

    await prisma.cT600Filing.update({ where: { id }, data: { status: "REJECTED", hmrcErrors: JSON.parse(JSON.stringify(result.errors)) } });
    await logAudit({
      userId: session.user.id,
      action: "CT600_REJECTED_BY_HMRC",
      endpoint: "/api/ct600/filings/status",
      responseCode: 200,
      ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
    });
    return NextResponse.json({ status: "REJECTED", errors: result.errors });
  } catch (err) {
    return NextResponse.json(
      { status: "PROCESSING", warning: err instanceof Error ? err.message : "Could not reach HMRC. Try again shortly." },
      { status: 200 }
    );
  }
}
