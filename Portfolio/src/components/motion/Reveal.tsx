"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { useOptionalPortfolioUI } from "@/components/providers/PortfolioProviders";

export type RevealVariant = "rise" | "fade" | "scale";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  variant?: RevealVariant;
}

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

function useReducedMotionSafe(): boolean {
  const ui = useOptionalPortfolioUI();
  if (ui?.preferences?.reduceMotion) return true;
  // In jsdom unit-test environments without IntersectionObserver, degrade safely
  // without introducing an SSR/browser hydration mismatch (`typeof window === "undefined"`).
  if (typeof window !== "undefined" && typeof window.IntersectionObserver !== "function") {
    return true;
  }
  return false;
}

/**
 * Editorial scroll-reveal container using GPU-only transform + opacity transitions.
 * Safely degrades to immediate render under reduced-motion or isolated test mounts.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  duration = 0.48,
  variant = "rise",
}: RevealProps) {
  const reducedMotion = useReducedMotionSafe();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const initialProps =
    variant === "fade"
      ? { opacity: 0.01 }
      : variant === "scale"
        ? { opacity: 0.01, scale: 0.97, y: 12 }
        : { opacity: 0.01, y: 20 };

  return (
    <motion.div
      initial={initialProps}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered sequence container for grids and lists of cards.
 */
export function RevealGroup({
  children,
  className,
  staggerDelay = 0.07,
}: {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
}) {
  const reducedMotion = useReducedMotionSafe();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Child item paired with RevealGroup for coordinated card choreography.
 */
export function RevealItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reducedMotion = useReducedMotionSafe();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0.01, y: 18 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.44, ease: EDITORIAL_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
