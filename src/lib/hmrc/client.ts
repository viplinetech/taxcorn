import { prisma } from "@/lib/prisma";
import { encrypt, decrypt } from "@/lib/encryption";
import { getHmrcConfig } from "@/lib/hmrc/config";
import { buildHmrcRequestHeaders } from "@/lib/hmrc/fraud-prevention-headers";

interface HmrcTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

/** Refreshes and returns a valid, decrypted HMRC access token for this user. */
async function getValidAccessToken(userId: string): Promise<string> {
  const connection = await prisma.hMRCConnection.findUnique({ where: { userId } });
  if (!connection || !connection.isActive) {
    throw new Error("No active HMRC connection for this user. They must reconnect via /dashboard/connect-hmrc.");
  }

  // Refresh 60s ahead of expiry to avoid a race against an in-flight request.
  if (connection.tokenExpiry.getTime() > Date.now() + 60_000) {
    return decrypt(connection.accessToken);
  }

  const { baseUrl, clientId, clientSecret } = getHmrcConfig();
  const res = await fetch(`${baseUrl}/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: "refresh_token",
      refresh_token: decrypt(connection.refreshToken),
    }),
  });

  if (!res.ok) {
    await prisma.hMRCConnection.update({ where: { userId }, data: { isActive: false } });
    throw new Error("HMRC refresh token rejected. The user must reconnect their HMRC account.");
  }

  const tokens = (await res.json()) as HmrcTokenResponse;
  await prisma.hMRCConnection.update({
    where: { userId },
    data: {
      accessToken: encrypt(tokens.access_token),
      refreshToken: encrypt(tokens.refresh_token),
      tokenExpiry: new Date(Date.now() + tokens.expires_in * 1000),
    },
  });

  return tokens.access_token;
}

/**
 * Makes an authenticated call to an HMRC MTD API endpoint, attaching the bearer token
 * plus every mandatory fraud prevention header. `incomingRequest` is the Next.js request
 * TaxCorn's own API route received from the browser - its Gov-Client-* headers (collected
 * client-side via collect-client-headers.ts) are forwarded through unchanged, as required;
 * TaxCorn must never fabricate or reuse stale Gov-Client-* values across requests.
 */
export async function callHmrcApi(
  userId: string,
  incomingRequest: Request,
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const [accessToken, fraudHeaders] = await Promise.all([
    getValidAccessToken(userId),
    Promise.resolve(buildHmrcRequestHeaders(incomingRequest)),
  ]);

  const { baseUrl } = getHmrcConfig();

  return fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      ...fraudHeaders,
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.hmrc.1.0+json",
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
}
