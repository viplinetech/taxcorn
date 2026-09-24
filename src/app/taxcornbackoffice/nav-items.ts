import { LayoutDashboard, Users, FileCheck2, ScrollText, Settings, Newspaper, Mail } from "lucide-react";

export const NAV = [
  { label: "Overview", href: "/taxcornbackoffice", icon: LayoutDashboard },
  { label: "Users", href: "/taxcornbackoffice/users", icon: Users },
  { label: "Filings", href: "/taxcornbackoffice/filings", icon: FileCheck2 },
  { label: "Blog", href: "/taxcornbackoffice/blog", icon: Newspaper },
  { label: "Messages", href: "/taxcornbackoffice/messages", icon: Mail },
  { label: "Audit Log", href: "/taxcornbackoffice/audit-log", icon: ScrollText },
  { label: "Settings", href: "/taxcornbackoffice/settings", icon: Settings },
] as const;
