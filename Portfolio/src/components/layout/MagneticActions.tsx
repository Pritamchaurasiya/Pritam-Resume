"use client";

import { useEffect } from "react";
import { useMotionPreference } from "@/components/motion/useMotionPreference";

const TARGET = ".studio .actions > *";
const PULL = 0.16;
const LIMIT = 6;

// The hero buttons lean a few pixels towards a mouse pointer. The stylesheet
// reads --pull-x and --pull-y through the `translate` property, so hover lifts
// and press states keep working. Mouse and fine pointers only, never reduced motion.
export function MagneticActions() {
  const calm = useMotionPreference();
  useEffect(() => {
    if (calm || !window.matchMedia?.("(hover: hover) and (pointer: fine)").matches)
      return;
    let active: HTMLElement | null = null;
    const release = () => {
      active?.style.removeProperty("--pull-x");
      active?.style.removeProperty("--pull-y");
      active = null;
    };
    const clamp = (value: number) => Math.max(-LIMIT, Math.min(LIMIT, value));
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const next =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>(TARGET)
          : null;
      if (next !== active) {
        release();
        active = next;
      }
      if (!active) return;
      const box = active.getBoundingClientRect();
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      active.style.setProperty("--pull-x", `${clamp(dx * PULL)}px`);
      active.style.setProperty("--pull-y", `${clamp(dy * PULL)}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", release);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", release);
      release();
    };
  }, [calm]);
  return null;
}
