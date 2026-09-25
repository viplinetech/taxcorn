import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const PRICING_PLANS = [
  {
    key: "vat",
    price: 19.99,
    period: "year",
    badge: null,
    highlight: false,
    features: [
      "MTD-compatible VAT return builder",
      "Auto box 3 & 5 calculations",
      "Quarterly deadline reminders",
      "Unlimited VAT submissions",
    ],
  },
  {
    key: "incomeTax",
    price: 19.99,
    period: "year",
    badge: null,
    highlight: false,
    features: [
      "Quarterly updates + final declaration",
      "For sole traders and landlords",
      "Self-employment & property income",
      "Unlimited submissions",
    ],
  },
  {
    key: "bundle",
    price: 29.99,
    period: "year",
    badge: "Most popular",
    highlight: true,
    features: [
      "Everything in VAT",
      "Everything in Income Tax",
      "One login for both",
      "Priority email support",
    ],
  },
  {
    key: "ct600",
    price: 49.99,
    period: "filing",
    badge: null,
    highlight: false,
    features: [
      "CT600 preparation and filing",
      "iXBRL accounts upload",
      "Companies House filing support",
      "No subscription required",
    ],
  },
];

const TESTIMONIALS = [
  { name: "Sarah Mitchell", role: "Sole Trader, Graphic Designer", quote: "TaxCorn made my quarterly VAT return take minutes instead of hours. I finally understand what I'm submitting.", rating: 5, order: 0 },
  { name: "James Okafor", role: "Landlord & Buy-to-Let Investor", quote: "Switching to Making Tax Digital felt daunting until I found TaxCorn. The reminders alone have saved me from late penalties twice.", rating: 5, order: 1 },
  { name: "Priya Shah", role: "Director, Shah Consulting Ltd", quote: "We use TaxCorn for our Corporation Tax filing every year now. Straightforward pricing, no surprises, and support actually responds.", rating: 5, order: 2 },
];

const FAQS = [
  { question: "What is Making Tax Digital (MTD)?", answer: "MTD is HMRC's initiative requiring VAT-registered businesses and, from April 2026, many sole traders and landlords, to keep digital records and submit tax returns using approved software like TaxCorn.", sections: ["home"], order: 0 },
  { question: "Is TaxCorn officially recognised by HMRC?", answer: "Yes. TaxCorn is built against HMRC's Making Tax Digital API and follows all required fraud prevention and security standards for MTD-compatible software.", sections: ["home"], order: 1 },
  { question: "Do I need a credit card to sign up?", answer: "No. You can create a free account, connect your HMRC Government Gateway, and prepare your return without entering any card details. You only pay when you're ready to submit.", sections: ["home", "pricing"], order: 2 },
  { question: "How much does TaxCorn cost?", answer: "VAT or Income Tax alone starts from £19.99/year, the VAT + Income Tax bundle is £29.99/year, and Corporation Tax (CT600) is £49.99 per filing with no subscription required.", sections: ["home", "pricing"], order: 3 },
  { question: "Is my data safe with TaxCorn?", answer: "Yes. We use 256-bit SSL encryption for all data in transit, AES-256 encryption for stored HMRC tokens, and we never sell your data. We are fully GDPR compliant.", sections: ["home", "pricing"], order: 4 },
  { question: "Does TaxCorn see my Government Gateway password?", answer: "Never. Your HMRC login happens directly on HMRC's own site via secure OAuth 2.0. TaxCorn only receives a permission token, never your password.", sections: ["home", "pricing"], order: 5 },
  { question: "Can I use TaxCorn on my phone?", answer: "Yes. TaxCorn is fully mobile-optimised so you can prepare and submit returns from your phone, tablet or desktop with the same great experience.", sections: ["home"], order: 6 },
  { question: "What happens if I miss a deadline?", answer: "TaxCorn sends email reminders 30, 7 and 1 day before every deadline so you're never caught out. If you do miss one, we'll help you file as soon as possible to minimise any penalty.", sections: ["home"], order: 7 },
  { question: "Can I disconnect my HMRC account at any time?", answer: "Yes, you can revoke the connection at any time from your dashboard. Doing so does not affect your filing history or account.", sections: ["home"], order: 8 },
  { question: "Do you offer a money-back guarantee?", answer: "Yes, every paid plan comes with a 30-day money-back guarantee, no questions asked.", sections: ["home", "pricing"], order: 9 },
];

const MTD_CALENDAR = {
  taxYearLabel: "2025/26",
  quarters: [
    { key: "q1", label: "Q1", from: "2025-04-06", to: "2025-07-05", due: "2025-08-05" },
    { key: "q2", label: "Q2", from: "2025-07-06", to: "2025-10-05", due: "2025-11-05" },
    { key: "q3", label: "Q3", from: "2025-10-06", to: "2026-01-05", due: "2026-02-05" },
    { key: "q4", label: "Q4", from: "2026-01-06", to: "2026-04-05", due: "2026-05-05" },
  ],
};

async function main() {
  for (const plan of PRICING_PLANS) {
    await prisma.pricingPlan.upsert({
      where: { key: plan.key },
      create: plan,
      update: {},
    });
  }

  const existingTestimonials = await prisma.testimonial.count();
  if (existingTestimonials === 0) {
    await prisma.testimonial.createMany({ data: TESTIMONIALS });
  }

  const existingFaqs = await prisma.fAQ.count();
  if (existingFaqs === 0) {
    await prisma.fAQ.createMany({ data: FAQS });
  }

  await prisma.siteSettings.upsert({
    where: { id: "default" },
    create: {
      id: "default",
      supportEmail: "support@taxcorn.co.uk",
      companyLegalText:
        "Taxcorn.co.uk is a trademark of Unicorn Consulting Group Ltd. Registered in England and Wales, company no. 12986940.",
      mtdCalendar: MTD_CALENDAR,
    },
    update: {},
  });

  // Backfill only the fields that are still empty, without clobbering anything an
  // admin may already have edited via the settings screen.
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  const patch: Record<string, unknown> = {};
  if (!settings?.supportEmail) patch.supportEmail = "support@taxcorn.co.uk";
  if (!settings?.companyLegalText)
    patch.companyLegalText =
      "Taxcorn.co.uk is a trademark of Unicorn Consulting Group Ltd. Registered in England and Wales, company no. 12986940.";
  if (!settings?.mtdCalendar) patch.mtdCalendar = MTD_CALENDAR;
  if (Object.keys(patch).length > 0) {
    await prisma.siteSettings.update({ where: { id: "default" }, data: patch });
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
