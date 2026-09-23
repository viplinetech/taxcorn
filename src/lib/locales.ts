export type Locale = {
  code: string;
  label: string;
  /** flag-icons country/region code, e.g. "gb", "gb-wls", "cn" */
  flagIcon: string;
};

export const LOCALES: Locale[] = [
  { code: "en", label: "English", flagIcon: "gb" },
  { code: "cy", label: "Cymraeg", flagIcon: "gb-wls" },
  { code: "es", label: "Español", flagIcon: "es" },
  { code: "fr", label: "Français", flagIcon: "fr" },
  { code: "de", label: "Deutsch", flagIcon: "de" },
  { code: "it", label: "Italiano", flagIcon: "it" },
  { code: "nl", label: "Nederlands", flagIcon: "nl" },
  { code: "pl", label: "Polski", flagIcon: "pl" },
  { code: "pt", label: "Português", flagIcon: "pt" },
  { code: "tr", label: "Türkçe", flagIcon: "tr" },
  { code: "zh", label: "中文", flagIcon: "cn" },
  { code: "ja", label: "日本語", flagIcon: "jp" },
];

export const LOCALE_CODES = LOCALES.map((l) => l.code);
export const DEFAULT_LOCALE = LOCALES[0];
export const DEFAULT_LOCALE_CODE = DEFAULT_LOCALE.code;
