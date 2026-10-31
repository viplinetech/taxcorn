import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { getSiteSettings } from "@/lib/site-settings";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPPORT") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const settings = await getSiteSettings();
  return NextResponse.json(settings);
}

const mtdQuarterSchema = z.object({
  key: z.string().min(1).max(20),
  label: z.string().min(1).max(20),
  from: z.string().min(1).max(20),
  to: z.string().min(1).max(20),
  due: z.string().min(1).max(20),
});

const patchSchema = z.object({
  siteIndexable: z.boolean().optional(),
  pricingVisible: z.boolean().optional(),
  supportEmail: z.string().email().max(200).optional(),
  companyLegalText: z.string().min(1).max(1000).optional(),
  mtdCalendar: z
    .object({
      taxYearLabel: z.string().min(1).max(20),
      quarters: z.array(mtdQuarterSchema).min(1).max(4),
    })
    .optional(),
});

export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPPORT") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success || Object.keys(parsed.data).length === 0) {
    return NextResponse.json({ error: parsed.success ? "No fields provided" : parsed.error.issues[0]?.message }, { status: 400 });
  }
  const data = parsed.data;

  await prisma.siteSettings.upsert({
    where: { id: "default" },
    create: { id: "default", ...data, updatedById: session.user.id },
    update: { ...data, updatedById: session.user.id },
  });

  const action =
    data.siteIndexable !== undefined
      ? data.siteIndexable
        ? "SITE_CRAWLING_ENABLED"
        : "SITE_CRAWLING_DISABLED"
      : data.pricingVisible !== undefined
        ? data.pricingVisible
          ? "PRICING_SHOWN"
          : "PRICING_HIDDEN"
        : data.mtdCalendar !== undefined
          ? "MTD_CALENDAR_UPDATED"
          : "SITE_SETTINGS_UPDATED";

  await logAudit({
    userId: session.user.id,
    action,
    endpoint: "/api/staff/site-settings",
    responseCode: 200,
  });

  return NextResponse.json({ ok: true, ...data });
}
