// Mock data for the TaxCorn authenticated dashboard.
// In production this would come from the database / HMRC API.

export const mockUser = {
  name: "Daniel Osei",
  firstName: "Daniel",
  email: "daniel@oseiplumbing.co.uk",
  phone: "07700 900123",
  businessName: "Osei Plumbing & Heating Ltd",
  businessType: "Limited Company",
  utrNumber: "1234567890",
  vatNumber: "GB123456789",
  companyNumber: "12345678",
  businessAddress: "14 Kings Road, Manchester, M1 4AB",
  accountStatus: "Pro" as "Free" | "Pro",
  plan: "VAT + Income Tax Bundle",
  onboardingComplete: false,
  lastLogin: "14 Aug 2026, 08:42 · Manchester, UK",
};

export type UrgencyLevel = "green" | "amber" | "red" | "overdue";

export function getUrgency(daysRemaining: number): UrgencyLevel {
  if (daysRemaining < 0) return "overdue";
  if (daysRemaining < 7) return "red";
  if (daysRemaining <= 30) return "amber";
  return "green";
}

export function daysUntil(dateStr: string): number {
  const today = new Date("2026-08-14T00:00:00");
  const target = new Date(dateStr);
  return Math.ceil((target.getTime() - today.getTime()) / 86400000);
}

// ---------------- VAT ----------------
export type VATStatus = "Open" | "Submitted" | "Overdue" | "Draft Saved";

export const vatObligations = [
  {
    periodKey: "26A1",
    periodLabel: "1 Apr 2026 – 30 Jun 2026",
    periodFrom: "2026-04-01",
    periodTo: "2026-06-30",
    dueDate: "2026-08-07",
    status: "Overdue" as VATStatus,
  },
  {
    periodKey: "26A2",
    periodLabel: "1 Jul 2026 – 30 Sep 2026",
    periodFrom: "2026-07-01",
    periodTo: "2026-09-30",
    dueDate: "2026-11-07",
    status: "Open" as VATStatus,
  },
  {
    periodKey: "26A3",
    periodLabel: "1 Oct 2026 – 31 Dec 2026",
    periodFrom: "2026-10-01",
    periodTo: "2026-12-31",
    dueDate: "2027-02-07",
    status: "Draft Saved" as VATStatus,
  },
];

export const vatFilingHistory = [
  {
    periodKey: "26A0",
    periodLabel: "1 Jan 2026 – 31 Mar 2026",
    dueDate: "2026-05-07",
    submittedDate: "2026-05-02",
    status: "Submitted" as VATStatus,
    hmrcReference: "VAT-9F3K2L8Q",
    amount: 2140.55,
  },
  {
    periodKey: "25A9",
    periodLabel: "1 Oct 2025 – 31 Dec 2025",
    dueDate: "2026-02-07",
    submittedDate: "2026-01-30",
    status: "Submitted" as VATStatus,
    hmrcReference: "VAT-7H1M9X2P",
    amount: 1890.2,
  },
];

// ---------------- Income Tax ----------------
export type ITStatus = "Open" | "Submitted" | "Overdue" | "Due Soon";

export const incomeTaxQuarters = [
  {
    quarter: "Q1",
    periodLabel: "6 Apr – 5 Jul 2026",
    dueDate: "2026-08-05",
    status: "Overdue" as ITStatus,
  },
  {
    quarter: "Q2",
    periodLabel: "6 Jul – 5 Oct 2026",
    dueDate: "2026-11-05",
    status: "Open" as ITStatus,
  },
  {
    quarter: "Q3",
    periodLabel: "6 Oct 2026 – 5 Jan 2027",
    dueDate: "2027-02-05",
    status: "Open" as ITStatus,
  },
  {
    quarter: "Q4",
    periodLabel: "6 Jan – 5 Apr 2027",
    dueDate: "2027-05-05",
    status: "Open" as ITStatus,
  },
];

export const expenseCategories = [
  { key: "cogs", label: "Cost of goods sold", hint: "Materials and stock bought to sell on" },
  { key: "construction", label: "Construction costs", hint: "Subcontractor and construction industry costs" },
  { key: "staff", label: "Staff costs", hint: "Salaries, wages, employer NI and pension contributions" },
  { key: "travel", label: "Travel and vehicle costs", hint: "Fuel, parking, vehicle insurance and repairs" },
  { key: "premises", label: "Premises costs", hint: "Rent, rates, utilities and insurance" },
  { key: "maintenance", label: "Maintenance costs", hint: "Repairs and maintenance of property and equipment" },
  { key: "admin", label: "Admin and office costs", hint: "Phone, stationery, software subscriptions" },
  { key: "advertising", label: "Advertising and marketing costs", hint: "Website, marketing materials, promotions" },
  { key: "interest", label: "Interest and finance charges", hint: "Interest on business loans and bank charges" },
  { key: "professional", label: "Professional fees", hint: "Accountancy, legal and other professional fees" },
  { key: "other", label: "Other allowable expenses", hint: "Any other allowable business expense" },
];

// ---------------- Filing history ----------------
export type FilingType = "VAT" | "Income Tax" | "Corporation Tax";
export type FilingStatus = "Submitted" | "Accepted" | "Rejected" | "Processing";

export const filingHistory = [
  {
    id: "f1",
    date: "2026-05-02",
    type: "VAT" as FilingType,
    period: "Q4 2025/26",
    status: "Accepted" as FilingStatus,
    hmrcReference: "VAT-9F3K2L8Q",
  },
  {
    id: "f2",
    date: "2026-01-30",
    type: "VAT" as FilingType,
    period: "Q3 2025/26",
    status: "Accepted" as FilingStatus,
    hmrcReference: "VAT-7H1M9X2P",
  },
  {
    id: "f3",
    date: "2025-11-04",
    type: "Income Tax" as FilingType,
    period: "Q2 2025/26",
    status: "Accepted" as FilingStatus,
    hmrcReference: "IT-4D8N1Z6R",
  },
  {
    id: "f4",
    date: "2025-08-04",
    type: "Income Tax" as FilingType,
    period: "Q1 2025/26",
    status: "Accepted" as FilingStatus,
    hmrcReference: "IT-2K7Q5W3T",
  },
  {
    id: "f5",
    date: "2025-05-01",
    type: "Corporation Tax" as FilingType,
    period: "FY 2024",
    status: "Processing" as FilingStatus,
    hmrcReference: "CT-1A9B3C5D",
  },
];

// ---------------- Notifications ----------------
export type NotificationType = "deadline" | "submission" | "action" | "system";

export const notifications = [
  {
    id: "n1",
    type: "action" as NotificationType,
    title: "Connect HMRC to enable filings",
    message: "You haven't connected your Government Gateway account yet. Connect now to keep filing on time.",
    createdAt: "2026-08-14T07:30:00",
    isRead: false,
    actionUrl: "/dashboard/connect-hmrc",
    actionLabel: "Connect HMRC",
  },
  {
    id: "n2",
    type: "deadline" as NotificationType,
    title: "VAT Return overdue",
    message: "Your VAT return for 1 Apr – 30 Jun 2026 was due on 7 Aug 2026. Submit as soon as possible to avoid penalties.",
    createdAt: "2026-08-14T06:00:00",
    isRead: false,
    actionUrl: "/dashboard/vat/26A1",
    actionLabel: "Start Return",
  },
  {
    id: "n3",
    type: "submission" as NotificationType,
    title: "VAT Return submitted",
    message: "Your VAT return for Q4 2025/26 was successfully submitted to HMRC. Reference: VAT-9F3K2L8Q",
    createdAt: "2026-05-02T11:15:00",
    isRead: true,
    actionUrl: "/dashboard/history",
    actionLabel: "View receipt",
  },
  {
    id: "n4",
    type: "system" as NotificationType,
    title: "TaxCorn maintenance scheduled",
    message: "We'll be carrying out scheduled maintenance on 20 Aug 2026, 1am–2am. Filing may be briefly unavailable.",
    createdAt: "2026-08-10T09:00:00",
    isRead: true,
    actionUrl: null,
    actionLabel: null,
  },
  {
    id: "n5",
    type: "deadline" as NotificationType,
    title: "Income Tax quarterly update due in 7 days",
    message: "Your Q1 2026/27 quarterly update is due 5 Aug 2026.",
    createdAt: "2026-07-29T09:00:00",
    isRead: true,
    actionUrl: "/dashboard/income-tax",
    actionLabel: "Start Update",
  },
];

// ---------------- Activity feed ----------------
export const recentActivity = [
  { id: "a1", text: "Draft saved for VAT return 1 Oct – 31 Dec 2026", timestamp: "2026-08-14T08:10:00" },
  { id: "a2", text: "Logged in from Manchester, UK", timestamp: "2026-08-14T08:00:00" },
  { id: "a3", text: "VAT return for Q4 2025/26 submitted to HMRC", timestamp: "2026-05-02T11:15:00" },
  { id: "a4", text: "Income Tax quarterly update (Q2) submitted", timestamp: "2025-11-04T14:22:00" },
  { id: "a5", text: "HMRC connection refreshed", timestamp: "2025-10-20T09:05:00" },
];

// ---------------- Deadlines (dashboard widget) ----------------
export const upcomingDeadlines = [
  { id: "d1", title: "VAT Return: 1 Apr – 30 Jun 2026", dueDate: "2026-08-07", href: "/dashboard/vat/26A1", type: "VAT" as FilingType },
  { id: "d2", title: "Income Tax Quarterly Update: Q1", dueDate: "2026-08-05", href: "/dashboard/income-tax/2026-27/Q1", type: "Income Tax" as FilingType },
  { id: "d3", title: "VAT Return: 1 Jul – 30 Sep 2026", dueDate: "2026-11-07", href: "/dashboard/vat/26A2", type: "VAT" as FilingType },
];

// ---------------- Billing ----------------
export const invoices = [
  { id: "inv1", date: "2026-07-01", description: "VAT + Income Tax Bundle: Annual Renewal", amount: 29.99, status: "Paid" },
  { id: "inv2", date: "2025-07-01", description: "VAT + Income Tax Bundle: Annual Renewal", amount: 29.99, status: "Paid" },
  { id: "inv3", date: "2025-05-01", description: "Corporation Tax CT600: FY 2024 Filing", amount: 59.99, status: "Paid" },
];

// ---------------- Support ----------------
export const popularArticles = [
  { id: "s1", title: "How to connect your Government Gateway account", category: "Connecting HMRC" },
  { id: "s2", title: "What counts as an allowable business expense?", category: "Income Tax" },
  { id: "s3", title: "Understanding your VAT boxes 1–9", category: "VAT Returns" },
  { id: "s4", title: "When is Making Tax Digital mandatory for me?", category: "Getting Started" },
  { id: "s5", title: "How to cancel or change your subscription", category: "Billing & Subscriptions" },
];

export const supportQuickLinks = [
  { title: "Getting Started", icon: "Rocket" },
  { title: "Connecting HMRC", icon: "Link2" },
  { title: "VAT Returns", icon: "Receipt" },
  { title: "Income Tax", icon: "FileText" },
  { title: "Corporation Tax", icon: "Building2" },
  { title: "Billing & Subscriptions", icon: "CreditCard" },
];

// ---------------- MTD tip ----------------
export const mtdTip = {
  title: "5 things to check before you submit your next VAT return",
  excerpt:
    "From matching figures to your bookkeeping software to double-checking your EU acquisitions boxes, here's a quick checklist to avoid the most common VAT filing mistakes.",
  href: "/blog/vat-return-checklist",
  category: "VAT Guides",
};

// ---------------- Relative time helper ----------------
export function relativeTime(dateStr: string): string {
  const now = new Date("2026-08-14T09:00:00");
  const then = new Date(dateStr);
  const diffMs = now.getTime() - then.getTime();
  const diffMin = Math.round(diffMs / 60000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin} minute${diffMin === 1 ? "" : "s"} ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hour${diffHr === 1 ? "" : "s"} ago`;
  const diffDay = Math.round(diffHr / 24);
  if (diffDay < 30) return `${diffDay} day${diffDay === 1 ? "" : "s"} ago`;
  const diffMonth = Math.round(diffDay / 30);
  if (diffMonth < 12) return `${diffMonth} month${diffMonth === 1 ? "" : "s"} ago`;
  const diffYear = Math.round(diffMonth / 12);
  return `${diffYear} year${diffYear === 1 ? "" : "s"} ago`;
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(value);
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
