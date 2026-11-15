import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { sendEmail, renderEmailLayout } from "@/lib/email";
import { formatCurrency } from "@/lib/format";

async function sendReceiptEmail(userId: string, params: { description: string; amount: number | null; currency: string | null }) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
  if (!user?.email) return;
  const amountText = params.amount != null && params.currency?.toLowerCase() === "gbp" ? formatCurrency(params.amount / 100) : null;

  await sendEmail({
    to: user.email,
    subject: "Your TaxCorn payment receipt",
    html: renderEmailLayout({
      previewText: `Payment received for ${params.description}.`,
      heading: "Payment received",
      bodyHtml: `<p>Thanks - we've received your payment for <strong>${params.description}</strong>.</p>${amountText ? `<p>Amount charged: <strong>${amountText}</strong></p>` : ""}`,
      ctaLabel: "View your billing",
      ctaUrl: `${process.env.NEXT_PUBLIC_SITE_URL || "https://taxcorn.co.uk"}/dashboard/billing`,
    }),
    text: `Payment received for ${params.description}.${amountText ? ` Amount charged: ${amountText}.` : ""}`,
  });
}

// Stripe signs this request itself - there is no logged-in user, so the signature
// check below is the only thing standing between this endpoint and anyone who can
// POST to it. Never trust the body without verifying it first.
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });

  const signature = request.headers.get("stripe-signature");
  const rawBody = await request.text();
  if (!signature) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  const stripe = getStripe();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const checkoutSession = event.data.object as Stripe.Checkout.Session;
      const userId = checkoutSession.metadata?.userId ?? checkoutSession.client_reference_id;

      if (checkoutSession.mode === "payment" && checkoutSession.metadata?.product === "ct600" && userId) {
        await prisma.cT600Payment.updateMany({
          where: { stripeSessionId: checkoutSession.id, usedAt: null },
          data: { stripePaymentIntentId: checkoutSession.payment_intent ? String(checkoutSession.payment_intent) : null },
        });
        await logAudit({ userId, action: "CT600_PAYMENT_COMPLETED", endpoint: "/api/billing/webhook", responseCode: 200 });
        await sendReceiptEmail(userId, {
          description: "your CT600 filing",
          amount: checkoutSession.amount_total,
          currency: checkoutSession.currency,
        });
        break;
      }

      const plan = checkoutSession.metadata?.plan;
      if (userId && plan && checkoutSession.subscription && checkoutSession.customer) {
        await upsertSubscription({
          userId,
          plan: planKeyToEnum(plan),
          stripeCustomerId: String(checkoutSession.customer),
          stripeSubscriptionId: String(checkoutSession.subscription),
        });
        await logAudit({ userId, action: "SUBSCRIPTION_ACTIVATED", endpoint: "/api/billing/webhook", responseCode: 200 });
        await sendReceiptEmail(userId, {
          description: `your ${planLabel(plan)} subscription`,
          amount: checkoutSession.amount_total,
          currency: checkoutSession.currency,
        });
      }
      break;
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      const userId = sub.metadata?.userId;
      if (userId) {
        const periodEndItem = sub.items.data[0]?.current_period_end;
        await prisma.subscription.updateMany({
          where: { stripeSubscriptionId: sub.id },
          data: {
            status: sub.status === "active" || sub.status === "trialing" ? "ACTIVE" : sub.status === "past_due" ? "PAST_DUE" : "CANCELLED",
            currentPeriodEnd: periodEndItem ? new Date(periodEndItem * 1000) : undefined,
            cancelAtPeriodEnd: sub.cancel_at_period_end,
          },
        });
        await logAudit({
          userId,
          action: event.type === "customer.subscription.deleted" ? "SUBSCRIPTION_CANCELLED" : "SUBSCRIPTION_UPDATED",
          endpoint: "/api/billing/webhook",
          responseCode: 200,
        });
      }
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}

function planKeyToEnum(plan: string): "VAT_ONLY" | "INCOME_TAX_ONLY" | "BUNDLE" {
  if (plan === "vat") return "VAT_ONLY";
  if (plan === "incomeTax") return "INCOME_TAX_ONLY";
  return "BUNDLE";
}

function planLabel(plan: string): string {
  if (plan === "vat") return "VAT";
  if (plan === "incomeTax") return "Income Tax";
  return "Bundle";
}

async function upsertSubscription(params: {
  userId: string;
  plan: "VAT_ONLY" | "INCOME_TAX_ONLY" | "BUNDLE";
  stripeCustomerId: string;
  stripeSubscriptionId: string;
}) {
  const existing = await prisma.subscription.findFirst({ where: { userId: params.userId } });
  if (existing) {
    await prisma.subscription.update({
      where: { id: existing.id },
      data: {
        plan: params.plan,
        status: "ACTIVE",
        stripeCustomerId: params.stripeCustomerId,
        stripeSubscriptionId: params.stripeSubscriptionId,
        cancelAtPeriodEnd: false,
      },
    });
  } else {
    await prisma.subscription.create({
      data: {
        userId: params.userId,
        plan: params.plan,
        status: "ACTIVE",
        stripeCustomerId: params.stripeCustomerId,
        stripeSubscriptionId: params.stripeSubscriptionId,
      },
    });
  }
}
