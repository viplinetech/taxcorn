import type { Metadata } from "next";
import { PublicHeader } from "@/components/shared/public-header";
import { PublicFooter } from "@/components/shared/public-footer";
import { prisma } from "@/lib/prisma";
import { FaqSearchList } from "@/components/shared/faq-search-list";
import { HelpAiChat } from "@/components/shared/help-ai-chat";

export const metadata: Metadata = {
  title: "Help Centre | TaxCorn",
  description: "Search the TaxCorn knowledge base or ask TaxCorn AI about VAT, Income Tax, Corporation Tax and Making Tax Digital.",
};

export const revalidate = 0;

export default async function HelpPage() {
  const faqs = await prisma.fAQ.findMany({
    where: { published: true },
    orderBy: { order: "asc" },
    select: { id: true, question: true, answer: true },
  });

  return (
    <div className="flex flex-1 flex-col">
      <PublicHeader />
      <main className="flex-1">
        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="font-heading text-4xl font-bold text-navy dark:text-white sm:text-5xl">
              Help Centre
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">
              Search our knowledge base or ask TaxCorn AI, available any time, for any question about TaxCorn or UK tax.
            </p>
          </div>

          <div className="mx-auto mt-14 grid max-w-6xl grid-cols-1 gap-8 lg:grid-cols-[1fr_420px]">
            <div className="min-w-0">
              <FaqSearchList faqs={faqs} />
            </div>
            <div>
              <HelpAiChat />
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
