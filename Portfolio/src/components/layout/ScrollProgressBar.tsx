"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useOptionalPortfolioUI } from "@/components/providers/PortfolioProviders";

/**
 * GPU-composited reading/scroll progress bar along the top header hairline.
 * Hidden automatically when printing or when reduced motion is enabled.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  const ui = useOptionalPortfolioUI();
  const reduceMotion = ui?.preferences?.reduceMotion ?? false;

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden bg-transparent"
    >
      <motion.div
        className="h-full origin-left bg-[var(--accent)]"
        style={{ scaleX: reduceMotion ? scrollYProgress : scaleX }}
      />
    </div>
  );
}
