"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

type Testimonial = {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
};

export function TestimonialCarousel({ items }: { items: Testimonial[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (items.length < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % items.length), 6000);
    return () => clearInterval(timer);
  }, [items.length]);

  const item = items[index];
  if (!item) return null;

  return (
    <div className="mx-auto max-w-xl">
      <AnimatePresence mode="wait">
        <motion.div
          key={item.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="rounded-2xl border-border shadow-sm">
            <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
              <div className="flex gap-0.5 text-teal">
                {Array.from({ length: item.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
                ))}
              </div>
              <p className="text-base italic leading-relaxed text-foreground">
                &ldquo;{item.quote}&rdquo;
              </p>
              <div>
                <p className="text-sm font-semibold text-navy dark:text-white">{item.name}</p>
                <p className="text-xs text-muted-foreground">{item.role}</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      {items.length > 1 && (
        <div className="mt-5 flex justify-center gap-2">
          {items.map((t, i) => (
            <button
              key={t.id}
              onClick={() => setIndex(i)}
              aria-label={`Show testimonial ${i + 1}`}
              className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-teal" : "w-2 bg-border"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
