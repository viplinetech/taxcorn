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
  question: z.string().min(1).max(300),
  answer: z.string().min(1).max(2000),
  sections: z.array(z.enum(["home", "pricing"])).min(1),
  published: z.boolean().optional(),
  order: z.number().int().min(0).max(10000).optional(),
});

export async function GET() {
  const { error } = await requireStaff();
  if (error) return error;

  const faqs = await prisma.fAQ.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json({ faqs });
}

export async function POST(request: Request) {
  const { session, error } = await requireStaff();
  if (error) return error;

  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid FAQ data" }, { status: 400 });
  }
  const data = parsed.data;

  const maxOrder = await prisma.fAQ.aggregate({ _max: { order: true } });
  const faq = await prisma.fAQ.create({
    data: {
      question: data.question,
      answer: data.answer,
      sections: data.sections,
      published: data.published ?? true,
      order: data.order ?? (maxOrder._max.order ?? -1) + 1,
      updatedById: session!.user.id,
    },
  });

  await logAudit({
    userId: session!.user.id,
    action: "FAQ_CREATED",
    endpoint: "/api/staff/faqs",
    responseCode: 200,
  });

  return NextResponse.json({ faq });
}
