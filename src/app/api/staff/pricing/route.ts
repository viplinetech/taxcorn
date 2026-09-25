import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { PLAN_KEYS } from "@/lib/pricing";

async function requireStaff() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPPORT") {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { session };
}

const updateSchema = z.object({
  key: z.enum(PLAN_KEYS),
  price: z.number().positive().max(100000),
  period: z.enum(["year", "filing"]),
  badge: z.string().max(60).nullable().optional(),
  highlight: z.boolean(),
  features: z.array(z.string().min(1).max(200)).min(1).max(20),
});

export async function GET() {
  const { error } = await requireStaff();
  if (error) return error;

  const plans = await prisma.pricingPlan.findMany({ orderBy: { key: "asc" } });
  return NextResponse.json({ plans });
}

export async function PATCH(request: Request) {
  const { session, error } = await requireStaff();
  if (error) return error;

  const body = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid pricing data" }, { status: 400 });
  }
  const data = parsed.data;

  const plan = await prisma.pricingPlan.upsert({
    where: { key: data.key },
    create: {
      key: data.key,
      price: data.price,
      period: data.period,
      badge: data.badge || null,
      highlight: data.highlight,
      features: data.features,
      updatedById: session!.user.id,
    },
    update: {
      price: data.price,
      period: data.period,
      badge: data.badge || null,
      highlight: data.highlight,
      features: data.features,
      updatedById: session!.user.id,
    },
  });

  await logAudit({
    userId: session!.user.id,
    action: "PRICING_PLAN_UPDATED",
    endpoint: "/api/staff/pricing",
    responseCode: 200,
  });

  return NextResponse.json({ plan });
}
