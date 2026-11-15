import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendEmail, renderEmailLayout } from "@/lib/email";

const schema = z.object({ email: z.string().email() });

function getIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

// Always returns the same ok response whether or not the email matches an
// account, so this can't be used to probe which emails are registered.
export async function POST(request: Request) {
  const ip = getIp(request);
  const { allowed } = checkRateLimit(`forgot-password:${ip}`, { max: 5, windowMs: 15 * 60 * 1000 });
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });

  if (user) {
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

    await prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
    });

    const resetUrl = `${process.env.NEXT_PUBLIC_SITE_URL || "https://taxcorn.co.uk"}/reset-password?token=${rawToken}`;
    await sendEmail({
      to: user.email,
      subject: "Reset your TaxCorn password",
      html: renderEmailLayout({
        previewText: "Reset your TaxCorn password - this link expires in 1 hour.",
        heading: "Reset your password",
        bodyHtml: `<p>We received a request to reset the password for <strong>${user.email}</strong>.</p><p>This link expires in 1 hour and can only be used once. If you didn't request this, you can safely ignore this email - your password won't change.</p>`,
        ctaLabel: "Choose a new password",
        ctaUrl: resetUrl,
      }),
      text: `Reset your TaxCorn password: ${resetUrl} (expires in 1 hour). If you didn't request this, ignore this email.`,
    });
  }

  return NextResponse.json({ ok: true });
}
