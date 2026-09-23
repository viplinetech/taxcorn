import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ShieldCheck, Lock, Landmark } from "lucide-react";
import { Logo } from "@/components/shared/logo";

export async function PublicFooter() {
  const t = await getTranslations("footer");

  const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
    {
      title: t("columns.product.title"),
      links: [
        { label: t("columns.product.features"), href: "/#services" },
        { label: t("columns.product.pricing"), href: "/pricing" },
        { label: t("columns.product.howItWorks"), href: "/how-it-works" },
        { label: t("columns.product.blog"), href: "/blog" },
      ],
    },
    {
      title: t("columns.support.title"),
      links: [
        { label: t("columns.support.helpCentre"), href: "/contact" },
        { label: t("columns.support.contact"), href: "/contact" },
        { label: t("columns.support.systemStatus"), href: "/contact" },
      ],
    },
    {
      title: t("columns.legal.title"),
      links: [
        { label: t("columns.legal.privacyPolicy"), href: "/privacy" },
        { label: t("columns.legal.termsOfService"), href: "/terms" },
        { label: t("columns.legal.cookiePolicy"), href: "/cookies" },
        { label: "GDPR", href: "/privacy#gdpr" },
      ],
    },
    {
      title: t("columns.company.title"),
      links: [
        { label: t("columns.company.about"), href: "/about" },
        { label: t("columns.company.security"), href: "/about" },
      ],
    },
  ];

  return (
    <footer className="border-t border-white/10 bg-navy-gradient text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Logo size="md" inverted />
            <p className="mt-3 max-w-xs font-sans text-sm font-light text-white/70">
              {t("tagline")}
            </p>
            <p className="mt-4 max-w-xs text-sm text-white/60">
              {t("description")}
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="font-heading text-sm font-semibold uppercase tracking-wide text-brand-gradient">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/70 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-4 border-t border-white/10 pt-6 text-xs text-white/60">
          <span className="inline-flex items-center gap-1.5">
            <Landmark className="h-4 w-4 text-teal" aria-hidden="true" />
            {t("trust.mtd")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-4 w-4 text-teal" aria-hidden="true" />
            {t("trust.ssl")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-teal" aria-hidden="true" />
            {t("trust.gdpr")}
          </span>
        </div>

        <div className="mt-6 flex flex-col items-center gap-2 pt-2 text-center text-xs text-white/50 sm:flex-row sm:justify-between sm:text-left">
          <p>
            Taxcorn.co.uk is a trademark of Unicorn Consulting Group Ltd. Registered in England and Wales,
            company no. 12986940.
          </p>
          <p>{t("copyright")}</p>
        </div>
      </div>
    </footer>
  );
}
