import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Route protection for the whole app, enforced before any page code runs.
 *
 * - /dashboard/**        any signed-in user (customer-facing app).
 * - /taxcornbackoffice/**    signed-in users with role ADMIN or SUPPORT only. The path
 *                        is deliberately not "/admin" - that's the single most
 *                        scanned/brute-forced path on the internet. An unguessable
 *                        path is a useful extra layer, but the real control is the
 *                        role check below; a hidden URL with no role check is not
 *                        security, it only delays discovery.
 *
 * Written by hand rather than next-auth's withAuth() helper because withAuth can only
 * redirect everyone who fails its check to the same sign-in page. That's wrong here:
 * a signed-in customer who wanders onto /taxcornbackoffice should land back on their own
 * dashboard, not get bounced to /login as if they were logged out.
 *
 * Next.js 16 renamed middleware.ts to proxy.ts; the file must export a default (or
 * named `proxy`) function, which this is.
 */
export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });

  if (pathname.startsWith("/taxcornbackoffice")) {
    if (!token) {
      const signInUrl = new URL("/login", request.url);
      signInUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(signInUrl);
    }
    if (token.role !== "ADMIN" && token.role !== "SUPPORT") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  // /dashboard/**
  if (!token) {
    const signInUrl = new URL("/login", request.url);
    signInUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(signInUrl);
  }
  if (token.role === "ADMIN" || token.role === "SUPPORT") {
    // Staff have no customer dashboard. Rewrite (not redirect) so the URL bar still
    // shows /dashboard while the response reads as a genuine "page doesn't exist" -
    // staff always stay confined to /taxcornbackoffice.
    return NextResponse.rewrite(new URL("/staff-no-dashboard", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/taxcornbackoffice/:path*"],
};
