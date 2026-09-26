import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { searchCompanies } from "@/lib/companies-house";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // A typeahead field fires one request per keystroke - keep this generous but bounded
  // so a runaway client loop can't burn through the (rate-limited, shared) CH API key.
  const limit = checkRateLimit(`ch-search:${session.user.id}`, { max: 60, windowMs: 60 * 1000 });
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many searches, slow down." }, { status: 429 });
  }

  const query = new URL(request.url).searchParams.get("q")?.trim();
  if (!query || query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const results = await searchCompanies(query);
    return NextResponse.json({ results });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Company search failed", results: [] },
      { status: 503 }
    );
  }
}
