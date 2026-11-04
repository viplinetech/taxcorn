import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getStripe, priceIdFor, type PayablePlanKey } from "@/lib/stripe";
import { logAudit } from "@/lib/audit";

const bodySchema = z.object({ plan: z.enum(["vat", "incomeTax", "bundle"]) });

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://taxcorn.co.uk").replace(/\/$/, "");

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid plan." }, { status: 400 });
  const plan = parsed.data.plan as PayablePlanKey;

  let priceId: string;
  try {
    priceId = priceIdFor(plan);
  } catch {
    return NextResponse.json({ error: "This plan isn't available for purchase yet. Please contact support." }, { status: 503 });
  }

  const stripe = getStripe();
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { email: true } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Reuse an existing Stripe customer for this user if one exists, so repeat purchases
  // and cancellations stay tied to a single Stripe-side customer record.
  const existing = await prisma.subscription.findFirst({
    where: { userId: session.user.id, stripeCustomerId: { not: null } },
    orderBy: { createdAt: "desc" },
    select: { stripeCustomerId: true },
  });

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: existing?.stripeCustomerId ?? undefined,
    customer_email: existing?.stripeCustomerId ? undefined : user.email ?? undefined,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${SITE_URL}/dashboard/billing?checkout=success`,
    cancel_url: `${SITE_URL}/dashboard/billing?checkout=cancelled`,
    client_reference_id: session.user.id,
    metadata: { userId: session.user.id, plan },
    subscription_data: { metadata: { userId: session.user.id, plan } },
  });

  if (!checkoutSession.url) {
    return NextResponse.json({ error: "Couldn't start checkout. Please try again." }, { status: 500 });
  }

  await logAudit({
    userId: session.user.id,
    action: "CHECKOUT_STARTED",
    endpoint: "/api/billing/checkout",
    responseCode: 200,
    ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
  });

  return NextResponse.json({ url: checkoutSession.url });
}
