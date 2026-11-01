import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { MotionConfig } from "framer-motion";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { ScrollProgress } from "@/components/shared/scroll-progress";
import { ChunkErrorReload } from "@/components/shared/chunk-error-reload";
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

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://taxcorn.co.uk").replace(/\/$/, "");

export async function generateMetadata(): Promise<Metadata> {
  const [{ siteIndexable, pricingVisible, faviconUrl, ogImageUrl }, plans] = await Promise.all([
    getSiteSettings().catch(() => ({ siteIndexable: true, pricingVisible: false, faviconUrl: null, ogImageUrl: null })),
    getPricingPlans().catch(() => null),
  ]);
  const title = "TaxCorn | File Your UK Taxes in Minutes";
  const description =
    pricingVisible && plans
      ? `The smarter, simpler way to file VAT, Income Tax and Corporation Tax directly to HMRC. Software built for Making Tax Digital, from ${formatPricePeriod(plans.vat, "short")}.`
      : "The smarter, simpler way to file VAT, Income Tax and Corporation Tax directly to HMRC. Software built for Making Tax Digital.";

  return {
    // Required for the relative image URLs below to resolve to absolute ones - social
    // platforms that preview a link (WhatsApp, LinkedIn, X, Slack, iMessage...) fetch
    // the image URL directly and need it to be absolute, not root-relative.
    metadataBase: new URL(SITE_URL),
    title,
    description,
    // Second layer alongside robots.txt: an admin toggle in /taxcornbackoffice/settings
    // can take the whole site out of search results (e.g. before a real launch) by
    // flipping SiteSettings.siteIndexable, which this reads on every request.
    robots: siteIndexable ? undefined : { index: false, follow: false },
    // Admin-uploaded favicon (storage/branding, served via /api/branding/logo/...) takes
    // priority over the static src/app/favicon.ico the moment one is uploaded, with no
    // rebuild needed - an explicit <link rel="icon"> always wins over the implicit one.
    icons: faviconUrl ? { icon: faviconUrl, shortcut: faviconUrl, apple: faviconUrl } : undefined,
    openGraph: {
      title,
      description,
      url: SITE_URL,
      siteName: "TaxCorn",
      locale: "en_GB",
      type: "website",
      images: ogImageUrl ? [{ url: ogImageUrl, width: 1200, height: 630, alt: "TaxCorn" }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImageUrl ? [ogImageUrl] : undefined,
    },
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
                    <ChunkErrorReload />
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
