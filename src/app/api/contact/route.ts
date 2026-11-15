import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { getSiteSettings } from "@/lib/site-settings";

const contactSchema = z.object({
  name: z.string().min(2).max(200),
  email: z.string().email().max(320),
  subject: z.string().min(3).max(300),
  message: z.string().min(10).max(5000),
});

function getIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: Request) {
  const ip = getIp(request);
  const { allowed } = checkRateLimit(`contact:${ip}`, { max: 5, windowMs: 15 * 60 * 1000 });
  if (!allowed) {
    return NextResponse.json({ error: "Too many messages sent. Please try again later." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
  }

  const { name, email, subject, message } = parsed.data;

  await prisma.contactMessage.create({
    data: { name, email, subject, message, ipAddress: ip },
  });

  if (process.env.RESEND_API_KEY) {
    try {
      const { Resend } = await import("resend");
      const resend = new Resend(process.env.RESEND_API_KEY);
      const { supportEmail } = await getSiteSettings();
      await resend.emails.send({
        from: `TaxCorn <${process.env.RESEND_FROM_EMAIL || "noreply@taxcorn.co.uk"}>`,
        to: supportEmail,
        replyTo: email,
        subject: `Contact form: ${subject}`,
        text: `From: ${name} <${email}>\n\n${message}`,
      });
    } catch {
      // Message is already safely stored; email delivery is a bonus, not a requirement.
    }
  }

  return NextResponse.json({ ok: true });
}
