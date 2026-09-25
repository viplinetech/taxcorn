import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

async function requireStaff() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPPORT") {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { session };
}

const updateSchema = z.object({
  name: z.string().min(1).max(120),
  role: z.string().min(1).max(160),
  quote: z.string().min(1).max(1000),
  rating: z.number().int().min(1).max(5),
  published: z.boolean(),
  order: z.number().int().min(0).max(10000),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { session, error } = await requireStaff();
  if (error) return error;
  const { id } = await params;

  const existing = await prisma.testimonial.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid testimonial data" }, { status: 400 });
  }
  const data = parsed.data;

  const testimonial = await prisma.testimonial.update({
    where: { id },
    data: { ...data, updatedById: session!.user.id },
  });

  await logAudit({
    userId: session!.user.id,
    action: "TESTIMONIAL_UPDATED",
    endpoint: `/api/staff/testimonials/${id}`,
    responseCode: 200,
  });

  return NextResponse.json({ testimonial });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { session, error } = await requireStaff();
  if (error) return error;
  const { id } = await params;

  const existing = await prisma.testimonial.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.testimonial.delete({ where: { id } });

  await logAudit({
    userId: session!.user.id,
    action: "TESTIMONIAL_DELETED",
    endpoint: `/api/staff/testimonials/${id}`,
    responseCode: 200,
  });

  return NextResponse.json({ ok: true });
}
