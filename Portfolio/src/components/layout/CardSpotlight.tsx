"use client";

import { useEffect } from "react";
import { useMotionPreference } from "@/components/motion/useMotionPreference";

const CARD = ".editorial-card";

// One pointer listener for the whole page: it tells the card under a mouse where
// the pointer is, and the stylesheet draws a soft accent glow there. Touch,
// pen and reduced-motion visitors never get it.
export function CardSpotlight() {
  const calm = useMotionPreference();
  useEffect(() => {
    if (calm || !window.matchMedia?.("(hover: hover) and (pointer: fine)").matches)
      return;
    let card: HTMLElement | null = null;
    let x = 0;
    let y = 0;
    let frame = 0;
    const clear = (el: HTMLElement | null) => {
      el?.style.removeProperty("--mx");
      el?.style.removeProperty("--my");
    };
    const paint = () => {
      frame = 0;
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${x - box.left}px`);
      card.style.setProperty("--my", `${y - box.top}px`);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const next =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>(CARD)
          : null;
      if (next !== card) {
        clear(card);
        card = next;
      }
      if (!card) return;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const onLeave = () => {
      clear(card);
      card = null;
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
      clear(card);
    };
  }, [calm]);
  return null;
}
