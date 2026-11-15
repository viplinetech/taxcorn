import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmail, renderEmailLayout } from "@/lib/email";
import { formatDate } from "@/lib/format";

const REMINDER_WINDOW_DAYS = 7;
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://taxcorn.co.uk";

// Called once a day by a VPS cron job (see deploy notes), not by any user action.
// Protected by a shared secret rather than a session, since there is no logged-in
// user making this request.
export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ error: "Cron not configured" }, { status: 503 });

  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const windowEnd = new Date(now.getTime() + REMINDER_WINDOW_DAYS * 24 * 60 * 60 * 1000);

  const vatObligations = await prisma.vATObligation.findMany({
    where: { status: "OPEN", reminderSentAt: null, dueDate: { gte: now, lte: windowEnd } },
    include: { user: { select: { email: true } } },
  });

  let vatSent = 0;
  for (const ob of vatObligations) {
    if (!ob.user.email) continue;
    await sendEmail({
      to: ob.user.email,
      subject: "Your VAT return is due soon",
      html: renderEmailLayout({
        previewText: `Your VAT return for ${formatDate(ob.periodFrom)} – ${formatDate(ob.periodTo)} is due ${formatDate(ob.dueDate)}.`,
        heading: "A VAT return is due soon",
        bodyHtml: `<p>Your VAT return for <strong>${formatDate(ob.periodFrom)} – ${formatDate(ob.periodTo)}</strong> is due on <strong>${formatDate(ob.dueDate)}</strong> and hasn't been submitted yet.</p>`,
        ctaLabel: "Complete your VAT return",
        ctaUrl: `${SITE_URL}/dashboard/vat`,
      }),
      text: `Your VAT return for ${formatDate(ob.periodFrom)} - ${formatDate(ob.periodTo)} is due ${formatDate(ob.dueDate)} and hasn't been submitted yet.`,
    });
    await prisma.vATObligation.update({ where: { id: ob.id }, data: { reminderSentAt: now } });
    vatSent++;
  }

  const itObligations = await prisma.incomeTaxObligation.findMany({
    where: { status: "OPEN", reminderSentAt: null, dueDate: { gte: now, lte: windowEnd } },
    include: { user: { select: { email: true } } },
  });

  let itSent = 0;
  for (const ob of itObligations) {
    if (!ob.user.email) continue;
    await sendEmail({
      to: ob.user.email,
      subject: "Your quarterly Income Tax update is due soon",
      html: renderEmailLayout({
        previewText: `Your Q${ob.quarter} ${ob.taxYear} quarterly update is due ${formatDate(ob.dueDate)}.`,
        heading: "A quarterly update is due soon",
        bodyHtml: `<p>Your quarterly update for <strong>Q${ob.quarter} ${ob.taxYear}</strong> is due on <strong>${formatDate(ob.dueDate)}</strong> and hasn't been submitted yet.</p>`,
        ctaLabel: "Complete your quarterly update",
        ctaUrl: `${SITE_URL}/dashboard/income-tax`,
      }),
      text: `Your Q${ob.quarter} ${ob.taxYear} quarterly update is due ${formatDate(ob.dueDate)} and hasn't been submitted yet.`,
    });
    await prisma.incomeTaxObligation.update({ where: { id: ob.id }, data: { reminderSentAt: now } });
    itSent++;
  }

  return NextResponse.json({ ok: true, vatSent, itSent });
}
