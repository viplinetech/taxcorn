import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getStripe, ct600PriceId } from "@/lib/stripe";
import { logAudit } from "@/lib/audit";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://taxcorn.co.uk").replace(/\/$/, "");

// One-off payment (not a subscription) for a single CT600 submission. Only meaningful
// once HMRC_CT_LIVE is on - see the gate in /api/ct600/filings, which is what this
// unused CT600Payment row actually unlocks.
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (process.env.HMRC_CT_LIVE !== "true") {
    return NextResponse.json({ error: "Corporation Tax submission isn't live yet - no payment needed." }, { status: 503 });
  }

  let priceId: string;
  try {
    priceId = ct600PriceId();
  } catch {
    return NextResponse.json({ error: "CT600 payment isn't available yet. Please contact support." }, { status: 503 });
  }

  const stripe = getStripe();
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { email: true } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: user.email ?? undefined,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${SITE_URL}/dashboard/corporation-tax?payment=success`,
    cancel_url: `${SITE_URL}/dashboard/corporation-tax?payment=cancelled`,
    client_reference_id: session.user.id,
    metadata: { userId: session.user.id, product: "ct600" },
  });

  if (!checkoutSession.url) {
    return NextResponse.json({ error: "Couldn't start checkout. Please try again." }, { status: 500 });
  }

  // Recorded as unused up front. The webhook only needs to flip usedAt - it never has
  // to create this row itself, so a webhook delivered out of order can't lose it.
  await prisma.cT600Payment.create({
    data: { userId: session.user.id, stripeSessionId: checkoutSession.id },
  });

  await logAudit({
    userId: session.user.id,
    action: "CT600_CHECKOUT_STARTED",
    endpoint: "/api/billing/ct600-checkout",
    responseCode: 200,
    ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
  });

  return NextResponse.json({ url: checkoutSession.url });
}
