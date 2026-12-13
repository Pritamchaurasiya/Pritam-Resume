"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useOptionalPortfolioUI } from "@/components/providers/PortfolioProviders";

interface ScrollToOptions {
  offset?: number;
  immediate?: boolean;
}

interface SmoothScrollContextValue {
  scrollTo: (target: string | number | HTMLElement, options?: ScrollToOptions) => void;
  pauseScroll: () => void;
  resumeScroll: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollTo: () => {},
  pauseScroll: () => {},
  resumeScroll: () => {},
});

/**
 * Coordinates Lenis smooth scrolling with GSAP ScrollTrigger ticks without
 * setting overflow: hidden on html/body so sticky 2.5D stages keep working.
 */
export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const ui = useOptionalPortfolioUI();
  const prefReduceMotion = ui?.preferences?.reduceMotion ?? false;

  useEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    const osReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (osReducedMotion || prefReduceMotion || window.matchMedia?.("(pointer: coarse)").matches) {
      return () => {
        ScrollTrigger.getAll().forEach((st) => st.refresh());
      };
    }

    const lenis = new Lenis({
      lerp: 0.095,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    const handleLenisScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on("scroll", handleLenisScroll);

    const onTick = (timeSeconds: number) => {
      lenis.raf(timeSeconds * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.off("scroll", handleLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefReduceMotion]);

  const scrollTo = useCallback(
    (target: string | number | HTMLElement, options?: ScrollToOptions) => {
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(target, {
          offset: options?.offset ?? 0,
          immediate: options?.immediate ?? false,
        });
        return;
      }

      if (typeof target === "number") {
        window.scrollTo({ top: target + (options?.offset ?? 0), behavior: "auto" });
      } else if (typeof target === "string") {
        const el = document.querySelector(target);
        if (el instanceof HTMLElement) {
          el.scrollIntoView({ behavior: prefReduceMotion || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
        }
      } else {
        target.scrollIntoView({ behavior: prefReduceMotion || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      }
    },
    [prefReduceMotion],
  );

  const pauseScroll = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const resumeScroll = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  return (
    <SmoothScrollContext.Provider value={{ scrollTo, pauseScroll, resumeScroll }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}
