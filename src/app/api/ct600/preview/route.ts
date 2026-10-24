import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { generateTaxComputationIxbrl, generateAccountsIxbrl } from "@/lib/ct600/ixbrl-generator";
import type { CT600Data } from "@/lib/ct600/types";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const type = body.type as string;
  const data = body.data as CT600Data;

  if (!data?.companyName || !data?.utr) {
    return NextResponse.json({ error: "Company name and UTR are required." }, { status: 400 });
  }

  const html = type === "accounts"
    ? generateAccountsIxbrl(data)
    : generateTaxComputationIxbrl(data);

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `inline; filename="${type === "accounts" ? "accounts" : "tax-computation"}.html"`,
    },
  });
}
