import { prisma } from "@/lib/prisma";
import { FaqsManager } from "./faqs-manager";

export default async function FaqsAdminPage() {
  const faqs = await prisma.fAQ.findMany({ orderBy: { order: "asc" } });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">FAQs</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Shown on the homepage and/or the pricing page, depending on which sections you tick.
        </p>
      </div>
      <FaqsManager
        initial={faqs.map((f) => ({
          id: f.id,
          question: f.question,
          answer: f.answer,
          sections: (Array.isArray(f.sections) ? f.sections : []) as ("home" | "pricing")[],
          published: f.published,
          order: f.order,
        }))}
      />
    </div>
  );
}
