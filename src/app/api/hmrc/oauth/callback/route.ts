import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getHmrcConfig } from "@/lib/hmrc/config";
import { encrypt, decrypt } from "@/lib/encryption";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

interface HmrcTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
  scope: string;
}

/**
 * Handles HMRC's redirect back after the user grants (or denies) access.
 * Exchanges the one-time authorization code for an access/refresh token pair,
 * then stores them encrypted at rest against this user's HMRCConnection row.
 */
export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.redirect(new URL("/login", process.env.NEXT_PUBLIC_SITE_URL));
  }

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  if (error) {
    return NextResponse.redirect(
      new URL(`/dashboard/connect-hmrc?error=${encodeURIComponent(error)}`, process.env.NEXT_PUBLIC_SITE_URL)
    );
  }
  if (!code || !state) {
    return NextResponse.redirect(new URL("/dashboard/connect-hmrc?error=missing_code", process.env.NEXT_PUBLIC_SITE_URL));
  }

  // Verify the state matches the user who started this flow (CSRF protection).
  let statePayload: { userId: string; nonce: string };
  try {
    statePayload = JSON.parse(decrypt(state));
  } catch {
    return NextResponse.redirect(new URL("/dashboard/connect-hmrc?error=invalid_state", process.env.NEXT_PUBLIC_SITE_URL));
  }
  if (statePayload.userId !== session.user.id) {
    return NextResponse.redirect(new URL("/dashboard/connect-hmrc?error=state_mismatch", process.env.NEXT_PUBLIC_SITE_URL));
  }

  const { baseUrl, clientId, clientSecret, redirectUri } = getHmrcConfig();

  const tokenRes = await fetch(`${baseUrl}/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
      code,
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.redirect(new URL("/dashboard/connect-hmrc?error=token_exchange_failed", process.env.NEXT_PUBLIC_SITE_URL));
  }

  const tokens = (await tokenRes.json()) as HmrcTokenResponse;
  const tokenExpiry = new Date(Date.now() + tokens.expires_in * 1000);

  await prisma.hMRCConnection.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      accessToken: encrypt(tokens.access_token),
      refreshToken: encrypt(tokens.refresh_token),
      tokenExpiry,
      // HMRC's token response does not include the Government Gateway ID directly;
      // fetch it from the /organisations or /individuals lookup API and store it here
      // once that call is wired up, rather than leaving it blank.
      governmentGatewayId: "",
    },
    update: {
      accessToken: encrypt(tokens.access_token),
      refreshToken: encrypt(tokens.refresh_token),
      tokenExpiry,
      isActive: true,
    },
  });

  await logAudit({
    userId: session.user.id,
    action: "HMRC_CONNECTED",
    endpoint: "/api/hmrc/oauth/callback",
    responseCode: 200,
    ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
  });

  return NextResponse.redirect(new URL("/dashboard/connect-hmrc?connected=true", process.env.NEXT_PUBLIC_SITE_URL));
}
