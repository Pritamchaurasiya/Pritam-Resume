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
    let seen = false;
    let frame = 0;
    const clear = (el: HTMLElement | null) => {
      el?.style.removeProperty("--mx");
      el?.style.removeProperty("--my");
    };
    const leave = () => {
      clear(card);
      card = null;
    };
    // Finds the card under the last known pointer position, so scrolling under a
    // still mouse moves the glow with it.
    const paint = () => {
      frame = 0;
      if (!seen) return;
      const under = document.elementFromPoint(x, y);
      const next = under ? under.closest<HTMLElement>(CARD) : null;
      if (next !== card) {
        clear(card);
        card = next;
      }
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${x - box.left}px`);
      card.style.setProperty("--my", `${y - box.top}px`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        seen = false;
        leave();
        return;
      }
      seen = true;
      x = event.clientX;
      y = event.clientY;
      schedule();
    };
    const onLeave = () => {
      seen = false;
      leave();
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    // Scroll does not bubble, so capture it to also catch inner scroll areas.
    document.addEventListener("scroll", schedule, { passive: true, capture: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("scroll", schedule, { capture: true });
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
      leave();
    };
  }, [calm]);
  return null;
}
