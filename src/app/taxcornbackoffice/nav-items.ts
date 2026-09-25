import { LayoutDashboard, Users, FileCheck2, ScrollText, Settings, Newspaper, Mail, Tag, MessageSquareQuote, HelpCircle } from "lucide-react";

export const NAV = [
  { label: "Overview", href: "/taxcornbackoffice", icon: LayoutDashboard },
  { label: "Users", href: "/taxcornbackoffice/users", icon: Users },
  { label: "Filings", href: "/taxcornbackoffice/filings", icon: FileCheck2 },
  { label: "Pricing", href: "/taxcornbackoffice/pricing", icon: Tag },
  { label: "Testimonials", href: "/taxcornbackoffice/testimonials", icon: MessageSquareQuote },
  { label: "FAQs", href: "/taxcornbackoffice/faqs", icon: HelpCircle },
  { label: "Blog", href: "/taxcornbackoffice/blog", icon: Newspaper },
  { label: "Messages", href: "/taxcornbackoffice/messages", icon: Mail },
  { label: "Audit Log", href: "/taxcornbackoffice/audit-log", icon: ScrollText },
  { label: "Settings", href: "/taxcornbackoffice/settings", icon: Settings },
] as const;
