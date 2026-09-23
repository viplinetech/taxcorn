import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

/**
 * Second layer of defence for every /taxcornbackoffice page, on top of src/proxy.ts.
 * Next.js's own docs warn that a proxy matcher change or route refactor can silently
 * remove proxy coverage, so server code must never assume proxy already checked this.
 */
export async function requireStaff() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login?callbackUrl=/taxcornbackoffice");
  }
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPPORT") {
    redirect("/dashboard");
  }
  return session;
}
