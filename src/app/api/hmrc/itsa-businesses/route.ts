import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { listHmrcBusinesses } from "@/lib/hmrc/itsa-client";

// GET: lists the self-employment/property businesses HMRC has for this user's NINO, so
// they can pick which one quarterly updates get filed against.
export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { nino: true } });
  if (!user?.nino) return NextResponse.json({ error: "Add your National Insurance number in Settings first." }, { status: 400 });

  try {
    const businesses = await listHmrcBusinesses(session.user.id, request, user.nino);
    return NextResponse.json({ businesses });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Couldn't reach HMRC." }, { status: 502 });
  }
}

const selectSchema = z.object({ businessId: z.string().min(1) });

// POST: saves which business TaxCorn files against, chosen from the GET list above.
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = selectSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid business." }, { status: 400 });

  await prisma.user.update({ where: { id: session.user.id }, data: { itsaBusinessId: parsed.data.businessId } });
  return NextResponse.json({ ok: true });
}
