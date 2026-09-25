import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ periodKey: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { periodKey } = await params;
  const obligation = await prisma.vATObligation.findFirst({
    where: { periodKey, userId: session.user.id },
  });
  if (!obligation) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ obligation });
}
