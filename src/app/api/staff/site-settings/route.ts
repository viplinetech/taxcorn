import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPPORT") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  return NextResponse.json({ siteIndexable: settings?.siteIndexable ?? true });
}

export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPPORT") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  if (typeof body?.siteIndexable !== "boolean") {
    return NextResponse.json({ error: "siteIndexable must be a boolean" }, { status: 400 });
  }

  await prisma.siteSettings.upsert({
    where: { id: "default" },
    create: { id: "default", siteIndexable: body.siteIndexable, updatedById: session.user.id },
    update: { siteIndexable: body.siteIndexable, updatedById: session.user.id },
  });

  await logAudit({
    userId: session.user.id,
    action: body.siteIndexable ? "SITE_CRAWLING_ENABLED" : "SITE_CRAWLING_DISABLED",
    endpoint: "/api/staff/site-settings",
    responseCode: 200,
  });

  return NextResponse.json({ siteIndexable: body.siteIndexable });
}
