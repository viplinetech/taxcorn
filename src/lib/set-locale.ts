"use server";

import { cookies } from "next/headers";
import { LOCALE_COOKIE } from "@/i18n/request";
import { LOCALE_CODES } from "@/lib/locales";

export async function setLocale(code: string) {
  if (!LOCALE_CODES.includes(code)) return;
  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE, code, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
}
