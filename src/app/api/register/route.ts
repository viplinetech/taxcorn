import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { checkRateLimit } from "@/lib/rate-limit";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { sendEmail, renderEmailLayout } from "@/lib/email";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  // Bot/abuse protection: at most 5 account-creation attempts per IP per 15 minutes.
  const limit = checkRateLimit(`register:${ip}`, { max: 5, windowMs: 15 * 60 * 1000 });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) } }
    );
  }

  const body = await request.json().catch(() => null);
  if (!body?.email || !body?.password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
  }
  if (!/^\S+@\S+\.\S+$/.test(body.email)) {
    return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  }
  if (body.password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
  }

  const captchaOk = await verifyTurnstileToken(body.captchaToken ?? null, ip);
  if (!captchaOk) {
    return NextResponse.json({ error: "Captcha verification failed. Please try again." }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email: body.email } });
  if (existing) {
    return NextResponse.json({ error: "An account with that email already exists" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(body.password, 12);

  const user = await prisma.user.create({
    data: {
      email: body.email,
      name: body.email.split("@")[0],
      passwordHash,
    },
  });

  await logAudit({
    userId: user.id,
    action: "USER_REGISTERED",
    endpoint: "/api/register",
    responseCode: 201,
    ipAddress: ip,
  });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://taxcorn.co.uk";
  await sendEmail({
    to: user.email,
    subject: "Welcome to TaxCorn",
    html: renderEmailLayout({
      previewText: "Your TaxCorn account is ready.",
      heading: "Welcome to TaxCorn",
      bodyHtml: `<p>Your account <strong>${user.email}</strong> has been created. You're ready to prepare and file your UK taxes in minutes.</p><p>If you didn't create this account, you can safely ignore this email.</p>`,
      ctaLabel: "Go to your dashboard",
      ctaUrl: `${siteUrl}/login`,
    }),
    text: `Welcome to TaxCorn! Your account (${user.email}) is ready. Log in at ${siteUrl}/login`,
  });

  return NextResponse.json({ success: true, email: user.email });
}
