"use client";

import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { useBranding } from "@/components/shared/branding-provider";

const IMAGE_HEIGHTS = { sm: 28, md: 36, lg: 56 };

export function Logo({
  className,
  showTagline = false,
  size = "md",
  inverted = false,
}: {
  className?: string;
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
  inverted?: boolean;
}) {
  const { lightLogoUrl, darkLogoUrl } = useBranding();
  const sizes = {
    sm: "text-xl",
    md: "text-2xl",
    lg: "text-4xl md:text-5xl",
  };
  const hasCustomLogo = lightLogoUrl || darkLogoUrl;
  const imgHeight = IMAGE_HEIGHTS[size];

  return (
    <Link href="/" className={cn("inline-flex flex-col group", className)}>
      {hasCustomLogo ? (
        <span className="inline-flex items-center" style={{ height: imgHeight }}>
          {/* Inverted contexts (dark hero panels, footer) always want the dark-mode logo,
              regardless of the site theme, since the background is dark either way. */}
          {inverted ? (
            <Image
              src={darkLogoUrl ?? lightLogoUrl!}
              alt="TaxCorn"
              height={imgHeight}
              width={imgHeight * 3}
              style={{ height: imgHeight, width: "auto" }}
              priority
            />
          ) : (
            <>
              <Image
                src={lightLogoUrl ?? darkLogoUrl!}
                alt="TaxCorn"
                height={imgHeight}
                width={imgHeight * 3}
                style={{ height: imgHeight, width: "auto" }}
                className="block dark:hidden"
                priority
              />
              <Image
                src={darkLogoUrl ?? lightLogoUrl!}
                alt="TaxCorn"
                height={imgHeight}
                width={imgHeight * 3}
                style={{ height: imgHeight, width: "auto" }}
                className="hidden dark:block"
                priority
              />
            </>
          )}
        </span>
      ) : (
        <span
          className={cn(
            "font-heading font-extrabold tracking-tight leading-none",
            sizes[size]
          )}
        >
          <span className={inverted ? "text-white" : "text-[#0B0C0C] dark:text-white"}>
            Tax
          </span>
          <span className="text-brand-gradient">Corn</span>
        </span>
      )}
      {showTagline && (
        <span
          className={cn(
            "mt-1 font-sans font-normal text-xs md:text-sm tracking-wide",
            inverted ? "text-white/70" : "text-muted-foreground"
          )}
        >
          File Your UK Taxes in Minutes
        </span>
      )}
    </Link>
  );
}
