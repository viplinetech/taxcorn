const VARIANTS = {
  teal: "from-teal/25 via-emerald/10",
  link: "from-[var(--link)]/20 via-teal/10",
  coral: "from-[var(--cta)]/15 via-emerald/10",
} as const;

export function SectionGlow({ variant = "teal" }: { variant?: keyof typeof VARIANTS }) {
  const grad = VARIANTS[variant];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className={`absolute -top-32 -left-24 h-96 w-96 rounded-full bg-gradient-to-br ${grad} to-transparent blur-3xl`} />
      <div className="absolute -bottom-24 -right-24 h-[26rem] w-[26rem] rounded-full bg-gradient-to-tr from-navy/15 via-teal/10 to-transparent blur-3xl" />
    </div>
  );
}
