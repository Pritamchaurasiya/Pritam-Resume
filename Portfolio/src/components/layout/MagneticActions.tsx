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
    // The pull already applied to the active button; its box includes it.
    let pullX = 0;
    let pullY = 0;
    const release = () => {
      active?.style.removeProperty("--pull-x");
      active?.style.removeProperty("--pull-y");
      active = null;
      pullX = 0;
      pullY = 0;
    };
    const clamp = (value: number) => Math.max(-LIMIT, Math.min(LIMIT, value));
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        release();
        return;
      }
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
      // Aim at the resting centre, not the centre the last pull moved it to.
      const dx = event.clientX - (box.left - pullX + box.width / 2);
      const dy = event.clientY - (box.top - pullY + box.height / 2);
      pullX = clamp(dx * PULL);
      pullY = clamp(dy * PULL);
      active.style.setProperty("--pull-x", `${pullX}px`);
      active.style.setProperty("--pull-y", `${pullY}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    // If the page scrolls under a still mouse, the button must not stay pulled.
    document.addEventListener("scroll", release, { passive: true, capture: true });
    document.documentElement.addEventListener("pointerleave", release);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("scroll", release, { capture: true });
      document.documentElement.removeEventListener("pointerleave", release);
      release();
    };
  }, [calm]);
  return null;
}
