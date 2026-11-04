import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PROFILE_SELECT = {
  name: true,
  email: true,
  phone: true,
  businessName: true,
  businessType: true,
  utrNumber: true,
  vatNumber: true,
  companyNumber: true,
  businessAddress: true,
  nino: true,
  itsaBusinessId: true,
  createdAt: true,
} as const;

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: PROFILE_SELECT });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ profile: user });
}

const updateSchema = z.object({
  name: z.string().max(120).optional(),
  phone: z.string().max(40).optional(),
  businessName: z.string().max(200).optional(),
  businessType: z.enum(["SOLE_TRADER", "LIMITED_COMPANY", "LANDLORD", "PARTNERSHIP"]).optional(),
  utrNumber: z.string().max(20).optional(),
  vatNumber: z.string().max(20).optional(),
  companyNumber: z.string().max(20).optional(),
  businessAddress: z.string().max(500).optional(),
  nino: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}\d{6}[A-D]$/, "Enter a valid National Insurance number, e.g. QQ123456C")
    .optional()
    .or(z.literal("")),
});

export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid profile data" }, { status: 400 });

  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: parsed.data,
    select: PROFILE_SELECT,
  });

  return NextResponse.json({ profile: user });
}
