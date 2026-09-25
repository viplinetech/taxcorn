import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const connection = await prisma.hMRCConnection.findUnique({
    where: { userId: session.user.id },
    select: { connectedAt: true, governmentGatewayId: true, lastSyncedAt: true, isActive: true },
  });

  return NextResponse.json({ connection });
}

export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const existing = await prisma.hMRCConnection.findUnique({ where: { userId: session.user.id } });
  if (!existing) return NextResponse.json({ error: "No HMRC connection found." }, { status: 404 });

  await prisma.hMRCConnection.delete({ where: { userId: session.user.id } });

  await logAudit({
    userId: session.user.id,
    action: "HMRC_CONNECTION_DISCONNECTED",
    endpoint: "/api/hmrc/connection",
    responseCode: 200,
    ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
  });

  return NextResponse.json({ ok: true });
}
