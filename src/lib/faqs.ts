import { prisma } from "@/lib/prisma";

export type FaqSection = "home" | "pricing";

export async function getPublishedFaqs(section: FaqSection) {
  const rows = await prisma.fAQ.findMany({
    where: { published: true },
    orderBy: { order: "asc" },
  });
  return rows
    .filter((r) => Array.isArray(r.sections) && (r.sections as string[]).includes(section))
    .map((r) => ({ id: r.id, question: r.question, answer: r.answer }));
}
