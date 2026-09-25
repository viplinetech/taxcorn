import { Mail, BookOpen, Sparkles, LifeBuoy } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/site-settings";
import { FaqSearchList } from "@/components/shared/faq-search-list";
import { HelpAiChat } from "@/components/shared/help-ai-chat";
import { SupportTicketPanel } from "./support-ticket-panel";

export default async function SupportPage() {
  const [faqs, settings] = await Promise.all([
    prisma.fAQ.findMany({
      where: { published: true },
      orderBy: { order: "asc" },
      select: { id: true, question: true, answer: true },
    }),
    getSiteSettings(),
  ]);

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">Help &amp; Support</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Search our knowledge base, ask TaxCorn AI, or send our team a message.
        </p>
      </div>

      <Tabs defaultValue="knowledge-base" className="w-full">
        <TabsList className="flex w-full flex-wrap h-auto gap-1 bg-muted p-1">
          <TabsTrigger value="knowledge-base" className="min-h-[40px] gap-1.5">
            <BookOpen className="h-4 w-4" /> Knowledge Base
          </TabsTrigger>
          <TabsTrigger value="ask-ai" className="min-h-[40px] gap-1.5">
            <Sparkles className="h-4 w-4" /> Ask TaxCorn AI
          </TabsTrigger>
          <TabsTrigger value="ticket" className="min-h-[40px] gap-1.5">
            <LifeBuoy className="h-4 w-4" /> Submit a Ticket
          </TabsTrigger>
        </TabsList>

        <TabsContent value="knowledge-base" className="mt-6">
          <Card className="p-5 md:p-6">
            <FaqSearchList faqs={faqs} />
          </Card>
        </TabsContent>

        <TabsContent value="ask-ai" className="mt-6">
          <HelpAiChat heightClassName="h-[600px]" />
        </TabsContent>

        <TabsContent value="ticket" className="mt-6">
          <SupportTicketPanel />
        </TabsContent>
      </Tabs>

      <Card className="p-5 flex items-center gap-3">
        <Mail className="h-8 w-8 text-[var(--navy)]" />
        <div>
          <p className="text-sm font-medium">{settings.supportEmail}</p>
          <p className="text-xs text-muted-foreground">We typically respond within 24 hours.</p>
        </div>
      </Card>
    </div>
  );
}
