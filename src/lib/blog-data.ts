export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  date: string;
  readTime: string;
  content: string[];
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "making-tax-digital-explained",
    title: "Making Tax Digital Explained: What It Means for You",
    excerpt:
      "HMRC's Making Tax Digital initiative is changing how millions of UK taxpayers file. Here's what you actually need to know.",
    category: "MTD",
    author: "TaxCorn Team",
    date: "2026-06-02",
    readTime: "5 min read",
    content: [
      "Making Tax Digital (MTD) is HMRC's long-running programme to move tax record-keeping and filing online. If you're VAT-registered, you're likely already filing under MTD for VAT. From April 2026, MTD for Income Tax begins rolling out to sole traders and landlords with qualifying income above £50,000, with lower thresholds following in later years.",
      "In practice, MTD means keeping digital records of your income and expenses, and submitting quarterly updates to HMRC using compatible software like TaxCorn, instead of one big annual tax return.",
      "The good news: quarterly updates don't need to be perfect. They're a running summary, refined with a final declaration at year end. TaxCorn handles the submission mechanics so you can focus on getting your numbers right.",
    ],
  },
  {
    slug: "vat-return-common-mistakes",
    title: "5 Common VAT Return Mistakes (and How to Avoid Them)",
    excerpt:
      "From reverse charge errors to reclaiming VAT on the wrong purchases, here are the mistakes we see most often.",
    category: "VAT",
    author: "TaxCorn Team",
    date: "2026-05-18",
    readTime: "6 min read",
    content: [
      "1. Reclaiming VAT on client entertainment: this is almost never allowable. 2. Missing the reverse charge on services bought from abroad. 3. Using the wrong VAT scheme (Flat Rate vs Standard) for your business type.",
      "4. Forgetting to account for VAT on fuel used privately. 5. Filing late, even by a day, which can trigger a penalty point under HMRC's new points-based system.",
      "TaxCorn flags many of these issues automatically as you prepare your return, with plain-English explanations of why a figure might be wrong.",
    ],
  },
  {
    slug: "self-assessment-deadlines-2025-26",
    title: "Self Assessment Deadlines You Can't Miss in 2025/26",
    excerpt:
      "A full rundown of the key Income Tax dates for the current tax year, including new MTD quarterly deadlines.",
    category: "Income Tax",
    author: "TaxCorn Team",
    date: "2026-04-30",
    readTime: "4 min read",
    content: [
      "The 2025/26 tax year runs from 6 April 2025 to 5 April 2026. If you're within MTD for Income Tax, you'll have four quarterly update deadlines plus a final declaration.",
      "Key dates: 7 August 2025 (Q1), 7 November 2025 (Q2), 7 February 2026 (Q3), 7 May 2026 (Q4), and 31 January 2027 for your final declaration and any balancing payment.",
      "Set a reminder: TaxCorn will email you 30, 7 and 1 day before each deadline automatically once you're set up.",
    ],
  },
  {
    slug: "corporation-tax-ct600-guide",
    title: "A Plain-English Guide to Filing Your CT600",
    excerpt:
      "Corporation Tax doesn't have to be intimidating. Here's what every limited company director should know before filing.",
    category: "Corporation Tax",
    author: "TaxCorn Team",
    date: "2026-04-10",
    readTime: "7 min read",
    content: [
      "Every active limited company must file a CT600 Company Tax Return, usually within 12 months of your accounting period end, with Corporation Tax paid within 9 months and 1 day.",
      "You'll need your statutory accounts, a tax computation, and any claims for reliefs (like R&D or capital allowances). TaxCorn lets you upload your accounts and walks you through the rest.",
      "Missing the deadline triggers an automatic £100 penalty, rising the longer it's left outstanding, so it pays to file early.",
    ],
  },
  {
    slug: "sole-trader-vs-limited-company",
    title: "Sole Trader vs Limited Company: Which Is Right for You?",
    excerpt:
      "Thinking about incorporating? Here's how the tax treatment, paperwork and liability really compare.",
    category: "General",
    author: "TaxCorn Team",
    date: "2026-03-22",
    readTime: "6 min read",
    content: [
      "As a sole trader, you and your business are legally the same. That means simpler admin, but unlimited personal liability and Income Tax on all profits via Self Assessment.",
      "A limited company is a separate legal entity. You'll pay Corporation Tax on profits and can pay yourself via salary and dividends, often more tax-efficient at higher profit levels, but with more filing obligations (CT600, annual accounts, Confirmation Statement).",
      "There's no universally right answer. It depends on your profit level, risk tolerance and growth plans. Many sole traders incorporate once profits pass roughly £30,000 to £40,000 a year.",
    ],
  },
  {
    slug: "hmrc-oauth-security-explained",
    title: "How TaxCorn Connects to HMRC, and Why It's Safe",
    excerpt:
      "A look under the hood at the OAuth 2.0 connection that lets TaxCorn file on your behalf without ever seeing your password.",
    category: "Security",
    author: "TaxCorn Team",
    date: "2026-03-05",
    readTime: "5 min read",
    content: [
      "When you click 'Connect HMRC' in TaxCorn, you're redirected to HMRC's own government.uk login page, not a page hosted by us. You log in there, directly with HMRC.",
      "HMRC then asks you to approve the specific permissions TaxCorn is requesting (for example, 'submit VAT returns'). Once approved, HMRC gives TaxCorn a limited-scope access token, never your password.",
      "That token is encrypted at rest with AES-256, can be revoked by you at any time from your dashboard, and only grants the exact permissions you approved.",
    ],
  },
];

export function getPostBySlug(slug: string) {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export const BLOG_CATEGORIES = [
  "All",
  ...Array.from(new Set(BLOG_POSTS.map((p) => p.category))),
];
