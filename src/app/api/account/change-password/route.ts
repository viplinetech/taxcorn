import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { checkRateLimit } from "@/lib/rate-limit";

// Works for any signed-in account, customer or staff - same endpoint, same rules,
// since "change your own password" isn't a role-specific action.
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const ipAddress = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();

  // Brute-force protection: someone with a hijacked session shouldn't be able to
  // spam-guess the current password via this endpoint either.
  const limit = checkRateLimit(`change-password:${session.user.id}`, { max: 5, windowMs: 15 * 60 * 1000 });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) } }
    );
  }

  const body = await request.json().catch(() => null);
  if (!body?.currentPassword || !body?.newPassword) {
    return NextResponse.json({ error: "Current and new password are required" }, { status: 400 });
  }
  if (body.newPassword.length < 8) {
    return NextResponse.json({ error: "New password must be at least 8 characters" }, { status: 400 });
  }
  if (body.currentPassword === body.newPassword) {
    return NextResponse.json({ error: "New password must be different from your current password" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user?.passwordHash) {
    return NextResponse.json(
      { error: "This account doesn't have a password set (signed in via Google). There's nothing to change here." },
      { status: 400 }
    );
  }

  const isCurrentValid = await bcrypt.compare(body.currentPassword, user.passwordHash);
  if (!isCurrentValid) {
    await logAudit({
      userId: user.id,
      action: "PASSWORD_CHANGE_FAILED",
      endpoint: "/api/account/change-password",
      responseCode: 401,
      ipAddress,
    });
    return NextResponse.json({ error: "Current password is incorrect" }, { status: 401 });
  }

  const newHash = await bcrypt.hash(body.newPassword, 12);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: newHash } });

  await logAudit({
    userId: user.id,
    action: "PASSWORD_CHANGED",
    endpoint: "/api/account/change-password",
    responseCode: 200,
    ipAddress,
  });

  return NextResponse.json({ success: true });
}
