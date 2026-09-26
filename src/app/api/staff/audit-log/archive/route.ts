import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireStaffApi() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPPORT") {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { session };
}

// Archives the given audit log entries - starts their 30-day countdown to permanent
// deletion (see purgeExpiredAuditLogs). Does not itself write a new audit log entry:
// logging every archive action would just add more rows to archive, forever.
export async function POST(request: Request) {
  const { error } = await requireStaffApi();
  if (error) return error;

  const body = await request.json().catch(() => null);
  if (!Array.isArray(body?.ids) || body.ids.length === 0) {
    return NextResponse.json({ error: "ids must be a non-empty array" }, { status: 400 });
  }

  const { count } = await prisma.auditLog.updateMany({
    where: { id: { in: body.ids } },
    data: { archivedAt: new Date() },
  });

  return NextResponse.json({ archived: count });
}

// Restores entries out of the archive, cancelling their deletion countdown.
export async function DELETE(request: Request) {
  const { error } = await requireStaffApi();
  if (error) return error;

  const body = await request.json().catch(() => null);
  if (!Array.isArray(body?.ids) || body.ids.length === 0) {
    return NextResponse.json({ error: "ids must be a non-empty array" }, { status: 400 });
  }

  const { count } = await prisma.auditLog.updateMany({
    where: { id: { in: body.ids } },
    data: { archivedAt: null },
  });

  return NextResponse.json({ restored: count });
}
