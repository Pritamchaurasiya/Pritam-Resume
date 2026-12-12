"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { useOptionalPortfolioUI } from "@/components/providers/PortfolioProviders";

/**
 * Subtle editorial page entrance keyed by route pathname.
 * Uses opacity-only fade so ancestor transform never breaks `position: sticky`
 * inside the 2.5D intro stage or sticky résumé sub-nav.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const ui = useOptionalPortfolioUI();
  const reduceMotion = ui?.preferences?.reduceMotion ?? false;

  if (reduceMotion) {
    return <>{children}</>;
  }

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0.92 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
