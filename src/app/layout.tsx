import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { MotionConfig } from "framer-motion";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { ScrollProgress } from "@/components/shared/scroll-progress";
import { BrandingProvider } from "@/components/shared/branding-provider";
import { SessionProvider } from "@/components/shared/session-provider";
import { getSiteSettings } from "@/lib/site-settings";
import { getPricingPlans, formatPricePeriod } from "@/lib/pricing";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const [{ siteIndexable }, plans] = await Promise.all([
    getSiteSettings().catch(() => ({ siteIndexable: true })),
    getPricingPlans().catch(() => null),
  ]);
  const priceText = plans ? formatPricePeriod(plans.vat, "short") : "£19.99/yr";
  return {
    title: "TaxCorn | File Your UK Taxes in Minutes",
    description: `The smarter, simpler way to file VAT, Income Tax and Corporation Tax directly to HMRC. Software built for Making Tax Digital, from ${priceText}.`,
    // Second layer alongside robots.txt: an admin toggle in /taxcornbackoffice/settings
    // can take the whole site out of search results (e.g. before a real launch) by
    // flipping SiteSettings.siteIndexable, which this reads on every request.
    robots: siteIndexable ? undefined : { index: false, follow: false },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  const messages = await getMessages();
  const branding = await getSiteSettings().catch(() => ({ lightLogoUrl: null, darkLogoUrl: null, siteIndexable: true }));

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <MotionConfig reducedMotion="user">
          <SessionProvider>
            <NextIntlClientProvider locale={locale} messages={messages}>
              <ThemeProvider
                attribute="class"
                defaultTheme="light"
                enableSystem
                disableTransitionOnChange
              >
                <TooltipProvider delayDuration={200}>
                  <BrandingProvider value={branding}>
                    <ScrollProgress />
                    {children}
                    <Toaster position="top-right" richColors closeButton />
                  </BrandingProvider>
                </TooltipProvider>
              </ThemeProvider>
            </NextIntlClientProvider>
          </SessionProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
