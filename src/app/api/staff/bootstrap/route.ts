import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

/**
 * One-time promotion of an existing registered account to ADMIN. There is no default
 * admin username/password anywhere in this app on purpose — shipping one is how
 * countless real breaches happen (attackers scan the internet for known default
 * credentials). Instead:
 *
 *   1. Register a normal account at /register with your own email and a strong password.
 *   2. Set ADMIN_BOOTSTRAP_SECRET in .env to a long random value you generate yourself
 *      (never commit it, never reuse it from anywhere else).
 *   3. POST to /api/staff/bootstrap with { "email": "you@taxcorn.co.uk", "secret": "<that value>" }.
 *   4. Log in normally at /login — you'll now land in /taxcornbackoffice.
 *
 * This route permanently refuses to run a second time once any ADMIN account exists,
 * so it cannot be used to mint additional admins later — only staff already inside
 * /taxcornbackoffice/users can do that (once that promotion UI exists).
 */
export async function POST(request: Request) {
  const secret = process.env.ADMIN_BOOTSTRAP_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "ADMIN_BOOTSTRAP_SECRET is not set. Add it to .env before bootstrapping an admin." },
      { status: 503 }
    );
  }

  const existingAdmin = await prisma.user.findFirst({ where: { role: "ADMIN" } });
  if (existingAdmin) {
    return NextResponse.json(
      { error: "An admin already exists. This bootstrap route is permanently disabled." },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => null);
  if (!body?.email || !body?.secret) {
    return NextResponse.json({ error: "email and secret are required" }, { status: 400 });
  }
  if (body.secret !== secret) {
    return NextResponse.json({ error: "Invalid secret" }, { status: 403 });
  }

  const user = await prisma.user.findUnique({ where: { email: body.email } });
  if (!user) {
    return NextResponse.json(
      { error: "No account with that email. Register at /register first, then bootstrap." },
      { status: 404 }
    );
  }

  await prisma.user.update({ where: { id: user.id }, data: { role: "ADMIN" } });
  await logAudit({
    userId: user.id,
    action: "ADMIN_BOOTSTRAPPED",
    endpoint: "/api/staff/bootstrap",
    responseCode: 200,
    ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
  });

  return NextResponse.json({ success: true, message: `${user.email} is now an admin. Log in at /login.` });
}
