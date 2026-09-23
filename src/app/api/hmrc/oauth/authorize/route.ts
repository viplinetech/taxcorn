import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { buildAuthorizeUrl } from "@/lib/hmrc/config";
import { encrypt } from "@/lib/encryption";

/**
 * Starts the HMRC OAuth 2.0 Authorization Code Grant flow.
 * Redirects the signed-in user to HMRC's consent screen, where they log in with
 * their own Government Gateway credentials — TaxCorn never sees that password.
 */
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.redirect(new URL("/login", process.env.NEXT_PUBLIC_SITE_URL));
  }

  // CSRF protection: state carries the encrypted user id so the callback can verify
  // this authorization was started by the same signed-in user, not injected by a third party.
  const state = encrypt(JSON.stringify({ userId: session.user.id, nonce: crypto.randomUUID() }));

  const authorizeUrl = buildAuthorizeUrl(state);
  return NextResponse.redirect(authorizeUrl);
}
