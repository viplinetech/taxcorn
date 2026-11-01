"use client";

import { useRef, useState } from "react";
import { Sparkles, Send, Loader2, Bot, User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type Message = { role: "user" | "assistant"; text: string };

export function HelpAiChat({ heightClassName = "h-[560px]" }: { heightClassName?: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const question = input.trim();
    if (!question || loading) return;

    const nextMessages: Message[] = [...messages, { role: "user", text: question }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    const res = await fetch("/api/help/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question,
        history: messages.slice(-10),
      }),
    });
    setLoading(false);

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      if (res.status === 503) setUnavailable(true);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: body.error ?? "Something went wrong. Please try again." },
      ]);
      return;
    }

    const { answer } = await res.json();
    setMessages((prev) => [...prev, { role: "assistant", text: answer }]);
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  return (
    <Card className={`flex ${heightClassName} flex-col overflow-hidden rounded-2xl border-border shadow-sm`}>
      <div className="flex items-center gap-2 border-b border-border bg-brand-gradient px-5 py-4 text-white">
        <Sparkles className="h-5 w-5" aria-hidden="true" />
        <div>
          <p className="font-heading text-sm font-semibold">Ask TaxCorn AI</p>
          <p className="text-xs text-white/80">Get an instant answer, grounded in our knowledge base</p>
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
        {messages.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Ask anything about VAT, Income Tax, Corporation Tax, Making Tax Digital, or how TaxCorn works.
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-2 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                m.role === "user" ? "bg-navy text-white" : "bg-teal/10 text-teal"
              }`}
            >
              {m.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>
            <div
              className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                m.role === "user" ? "bg-navy text-white" : "bg-muted text-foreground"
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Thinking…
          </div>
        )}
        <div ref={bottomRef} />
      </CardContent>

      <form onSubmit={handleSend} method="post" className="flex items-center gap-2 border-t border-border p-3">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={unavailable ? "TaxCorn AI not set up yet, browse FAQs below" : "Type your question…"}
          disabled={unavailable}
          maxLength={1000}
          className="h-11"
        />
        <Button type="submit" disabled={loading || unavailable || !input.trim()} className="h-11 w-11 shrink-0 rounded-full bg-brand-gradient p-0 text-white">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </Card>
  );
}
