"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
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

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const reduced = useMotionPreference();
  const locks = useRef(0);
  const overflow = useRef("");
  // Native wheel and touch scrolling need no permanent JavaScript frame loop.
  const scrollTo = useCallback(
    (target: string | number | HTMLElement, options?: ScrollToOptions) => {
      const behavior = reduced || options?.immediate ? "instant" : "smooth";
      const el =
        typeof target === "string" ? document.querySelector(target) : target;
      if (typeof el === "number") {
        window.scrollTo({ top: el + (options?.offset ?? 0), behavior });
      } else if (el instanceof HTMLElement) {
        if (options?.offset === undefined) el.scrollIntoView({ behavior });
        else
          window.scrollTo({
            top:
              window.scrollY + el.getBoundingClientRect().top + options.offset,
            behavior,
          });
      }
    },
    [reduced],
  );
  // During a transition, a second dialog can open before the first finishes closing.
  const pauseScroll = useCallback(() => {
    if (locks.current++ === 0) {
      overflow.current = document.documentElement.style.overflow;
      document.documentElement.style.overflow = "hidden";
    }
  }, []);
  const resumeScroll = useCallback(() => {
    if (locks.current > 0 && --locks.current === 0)
      document.documentElement.style.overflow = overflow.current;
  }, []);
  const value = useMemo(
    () => ({ scrollTo, pauseScroll, resumeScroll }),
    [scrollTo, pauseScroll, resumeScroll],
  );
  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}
