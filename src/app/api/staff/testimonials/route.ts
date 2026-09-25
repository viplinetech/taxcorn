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

const createSchema = z.object({
  name: z.string().min(1).max(120),
  role: z.string().min(1).max(160),
  quote: z.string().min(1).max(1000),
  rating: z.number().int().min(1).max(5),
  published: z.boolean().optional(),
  order: z.number().int().min(0).max(10000).optional(),
});

export async function GET() {
  const { error } = await requireStaff();
  if (error) return error;

  const testimonials = await prisma.testimonial.findMany({
    orderBy: { order: "asc" },
    include: { user: { select: { email: true } } },
  });
  return NextResponse.json({ testimonials });
}

export async function POST(request: Request) {
  const { session, error } = await requireStaff();
  if (error) return error;

  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid testimonial data" }, { status: 400 });
  }
  const data = parsed.data;

  const maxOrder = await prisma.testimonial.aggregate({ _max: { order: true } });
  const testimonial = await prisma.testimonial.create({
    data: {
      name: data.name,
      role: data.role,
      quote: data.quote,
      rating: data.rating,
      published: data.published ?? true,
      order: data.order ?? (maxOrder._max.order ?? -1) + 1,
      updatedById: session!.user.id,
    },
  });

  await logAudit({
    userId: session!.user.id,
    action: "TESTIMONIAL_CREATED",
    endpoint: "/api/staff/testimonials",
    responseCode: 200,
  });

  return NextResponse.json({ testimonial });
}
