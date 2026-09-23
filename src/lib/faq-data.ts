export const FAQS: { id: string; q: string; a: string }[] = [
  {
    id: "mtd",
    q: "What is Making Tax Digital (MTD)?",
    a: "MTD is HMRC's initiative requiring VAT-registered businesses and, from April 2026, many sole traders and landlords, to keep digital records and submit tax returns using approved software like TaxCorn.",
  },
  {
    id: "recognition",
    q: "Is TaxCorn officially recognised by HMRC?",
    a: "Yes. TaxCorn is built against HMRC's Making Tax Digital API and follows all required fraud prevention and security standards for MTD-compatible software.",
  },
  {
    id: "card",
    q: "Do I need a credit card to sign up?",
    a: "No. You can create a free account, connect your HMRC Government Gateway, and prepare your return without entering any card details. You only pay when you're ready to submit.",
  },
  {
    id: "cost",
    q: "How much does TaxCorn cost?",
    a: "VAT or Income Tax alone starts from £19.99/year, the VAT + Income Tax bundle is £29.99/year, and Corporation Tax (CT600) is £49.99 per filing with no subscription required.",
  },
  {
    id: "dataSafety",
    q: "Is my data safe with TaxCorn?",
    a: "Yes. We use 256-bit SSL encryption for all data in transit, AES-256 encryption for stored HMRC tokens, and we never sell your data. We are fully GDPR compliant.",
  },
  {
    id: "gatewayPassword",
    q: "Does TaxCorn see my Government Gateway password?",
    a: "Never. Your HMRC login happens directly on HMRC's own site via secure OAuth 2.0. TaxCorn only receives a permission token, never your password.",
  },
  {
    id: "mobile",
    q: "Can I use TaxCorn on my phone?",
    a: "Yes. TaxCorn is fully mobile-optimised so you can prepare and submit returns from your phone, tablet or desktop with the same great experience.",
  },
  {
    id: "deadlineMiss",
    q: "What happens if I miss a deadline?",
    a: "TaxCorn sends email reminders 30, 7 and 1 day before every deadline so you're never caught out. If you do miss one, we'll help you file as soon as possible to minimise any penalty.",
  },
  {
    id: "disconnect",
    q: "Can I disconnect my HMRC account at any time?",
    a: "Yes, you can revoke the connection at any time from your dashboard. Doing so does not affect your filing history or account.",
  },
  {
    id: "moneyBack",
    q: "Do you offer a money-back guarantee?",
    a: "Yes, every paid plan comes with a 30-day money-back guarantee, no questions asked.",
  },
];
