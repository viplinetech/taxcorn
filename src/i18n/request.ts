import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import { LOCALE_CODES, DEFAULT_LOCALE_CODE } from "@/lib/locales";

export const LOCALE_COOKIE = "taxcorn-locale";

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value;
  const locale =
    cookieLocale && LOCALE_CODES.includes(cookieLocale)
      ? cookieLocale
      : DEFAULT_LOCALE_CODE;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
