import { NextResponse } from "next/server";
import { z } from "zod";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/site-settings";
import { checkRateLimit } from "@/lib/rate-limit";

const askSchema = z.object({
  question: z.string().min(1).max(1000),
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(4000) }))
    .max(10)
    .optional(),
});

function getIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: Request) {
  const ip = getIp(request);
  const { allowed } = checkRateLimit(`help-ask:${ip}`, { max: 20, windowMs: 60 * 60 * 1000 });
  if (!allowed) {
    return NextResponse.json({ error: "Too many questions. Please try again in a while." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = askSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid question." }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "The AI assistant isn't set up yet. Please browse the FAQs below or contact support." },
      { status: 503 }
    );
  }

  const [faqs, settings] = await Promise.all([
    prisma.fAQ.findMany({ where: { published: true }, orderBy: { order: "asc" }, select: { question: true, answer: true } }),
    getSiteSettings(),
  ]);

  const faqContext = faqs.map((f, i) => `${i + 1}. Q: ${f.question}\n   A: ${f.answer}`).join("\n\n");

  const systemInstruction = `You are the AI help assistant for TaxCorn (taxcorn.co.uk), a UK tax-filing SaaS platform for VAT, Income Tax, Self Assessment and Corporation Tax, built for Making Tax Digital (MTD).

Answer customer questions helpfully and accurately using the knowledge base below as your primary source of truth. You may also use general knowledge of UK tax rules (VAT, Income Tax, Self Assessment, Corporation Tax, MTD) to help explain concepts, but always be clear you are not providing formal tax advice and that HMRC's own guidance or a qualified accountant should be consulted for anything specific to the customer's situation.

Never invent details about TaxCorn's own pricing, features or policies beyond what's in the knowledge base below - if you don't know, say so and suggest contacting support at ${settings.supportEmail}.

Keep answers concise, plain-English, and friendly. Use short paragraphs or bullet points where helpful.

TAXCORN KNOWLEDGE BASE:
${faqContext}`;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      systemInstruction,
    });

    const history = (parsed.data.history ?? []).map((h) => ({
      role: h.role === "assistant" ? ("model" as const) : ("user" as const),
      parts: [{ text: h.text }],
    }));

    const chat = model.startChat({ history });
    const result = await chat.sendMessage(parsed.data.question);
    const answer = result.response.text();

    return NextResponse.json({ answer });
  } catch (err) {
    console.error("Gemini help request failed:", err);
    return NextResponse.json(
      { error: "The AI assistant couldn't answer right now. Please try again or browse the FAQs below." },
      { status: 502 }
    );
  }
}
