"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
} from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotionPreference } from "./motion/useMotionPreference";

interface ScrollToOptions {
  offset?: number;
  immediate?: boolean;
}

interface SmoothScrollContextValue {
  scrollTo: (
    target: string | number | HTMLElement,
    options?: ScrollToOptions,
  ) => void;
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
export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const lenisRef = useRef<Lenis | null>(null);
  const prefReduceMotion = useMotionPreference();

  useEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    if (prefReduceMotion || window.matchMedia?.("(pointer: coarse)").matches)
      return;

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

      const behavior =
        prefReduceMotion || options?.immediate ? "instant" : "smooth";
      const el =
        typeof target === "string" ? document.querySelector(target) : target;
      if (typeof el === "number") {
        window.scrollTo({ top: el + (options?.offset ?? 0), behavior });
      } else if (el instanceof HTMLElement) {
        if (options?.offset !== undefined) {
          window.scrollTo({
            top:
              window.scrollY + el.getBoundingClientRect().top + options.offset,
            behavior,
          });
        } else el.scrollIntoView({ behavior });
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
    <SmoothScrollContext.Provider
      value={{ scrollTo, pauseScroll, resumeScroll }}
    >
      {children}
    </SmoothScrollContext.Provider>
  );
}

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}
