"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

export function HeroParallax() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yTop = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const yBottom = useTransform(scrollYProgress, [0, 1], [0, -90]);

  return (
    <div ref={ref} className="pointer-events-none absolute inset-0" aria-hidden="true">
      <motion.div
        style={{ y: yTop }}
        className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-gradient-to-br from-teal/30 via-emerald/20 to-transparent blur-3xl"
      />
      <motion.div
        style={{ y: yBottom }}
        className="absolute -bottom-24 -right-24 h-[28rem] w-[28rem] rounded-full bg-gradient-to-tr from-navy/20 via-teal/10 to-transparent blur-3xl"
      />
    </div>
  );
}
