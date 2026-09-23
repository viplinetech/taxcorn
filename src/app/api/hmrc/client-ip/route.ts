import { NextResponse } from "next/server";

/**
 * Echoes back the public IP/port this server observed for the current connection.
 * The browser has no way to read its own public IP directly, and HMRC's
 * Gov-Client-Public-IP / Gov-Client-Public-Port headers must reflect the real
 * originating connection, not a third-party lookup service.
 */
export async function GET(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip = forwardedFor?.split(",")[0]?.trim() ?? "0.0.0.0";
  // Behind most proxies/load balancers the client's source port is not preserved;
  // if deploying behind one that does forward it (e.g. via a custom header), read it here.
  const port = request.headers.get("x-forwarded-port") ?? "0";

  return NextResponse.json({ ip, port });
}
