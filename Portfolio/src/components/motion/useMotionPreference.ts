"use client";

import { useSyncExternalStore } from "react";
import { useOptionalPortfolioUI } from "@/components/providers/PortfolioProviders";

const query = "(prefers-reduced-motion: reduce)";
function subscribe(notify: () => void) {
  const media = window.matchMedia?.(query);
  media?.addEventListener?.("change", notify);
  return () => media?.removeEventListener?.("change", notify);
}
const current = () => !!window.matchMedia?.(query).matches;

export function useMotionPreference() {
  const ui = useOptionalPortfolioUI();
  const system = useSyncExternalStore(subscribe, current, () => false);
  return system || !!ui?.preferences?.reduceMotion;
}
