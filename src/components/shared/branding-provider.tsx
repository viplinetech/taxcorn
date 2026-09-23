"use client";

import { createContext, useContext, type ReactNode } from "react";

export interface Branding {
  lightLogoUrl: string | null;
  darkLogoUrl: string | null;
}

const BrandingContext = createContext<Branding>({ lightLogoUrl: null, darkLogoUrl: null });

export function BrandingProvider({ value, children }: { value: Branding; children: ReactNode }) {
  return <BrandingContext.Provider value={value}>{children}</BrandingContext.Provider>;
}

export function useBranding() {
  return useContext(BrandingContext);
}
