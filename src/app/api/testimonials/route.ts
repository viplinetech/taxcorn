import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const submitSchema = z.object({
  name: z.string().min(2).max(120),
  role: z.string().min(2).max(160),
  quote: z.string().min(10).max(1000),
  rating: z.number().int().min(1).max(5),
});

// A signed-in customer's own testimonial, whatever its current publish state.
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const testimonial = await prisma.testimonial.findUnique({ where: { userId: session.user.id } });
  return NextResponse.json({ testimonial });
}

// Create or edit the signed-in customer's testimonial. Resubmitting always resets
// `published` to false — an edited quote needs re-approval before it goes back live.
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = submitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid submission." }, { status: 400 });
  }
  const data = parsed.data;

  const maxOrder = await prisma.testimonial.aggregate({ _max: { order: true } });
  const testimonial = await prisma.testimonial.upsert({
    where: { userId: session.user.id },
    create: {
      name: data.name,
      role: data.role,
      quote: data.quote,
      rating: data.rating,
      published: false,
      order: (maxOrder._max.order ?? -1) + 1,
      userId: session.user.id,
    },
    update: {
      name: data.name,
      role: data.role,
      quote: data.quote,
      rating: data.rating,
      published: false,
    },
  });

  return NextResponse.json({ testimonial });
}
