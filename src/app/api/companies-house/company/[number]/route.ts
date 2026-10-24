import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getCompanyDetails } from "@/lib/companies-house";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET(_request: Request, { params }: { params: Promise<{ number: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const limit = checkRateLimit(`ch-company:${session.user.id}`, { max: 30, windowMs: 60 * 1000 });
  if (!limit.allowed) return NextResponse.json({ error: "Too many lookups, slow down." }, { status: 429 });

  const { number } = await params;
  if (!/^[A-Z0-9]{6,10}$/i.test(number)) {
    return NextResponse.json({ error: "Invalid company number." }, { status: 400 });
  }

  try {
    const company = await getCompanyDetails(number);
    return NextResponse.json({ company });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Company lookup failed" }, { status: 503 });
  }
}
