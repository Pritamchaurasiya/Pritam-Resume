"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { useSmoothScroll } from "./SmoothScrollProvider";

// Share the same keyboard and touch behaviour across the Guide and case studies.
export function useDialogFocus(onDismiss: () => void) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const dismiss = useEffectEvent(onDismiss);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    const previous = document.activeElement;
    pauseScroll();
    root.style.overflow = "hidden";
    const target =
      !window.matchMedia?.("(pointer: coarse)").matches &&
      dialog.querySelector("input");
    const initial =
      target ||
      dialog.querySelector<HTMLElement>("[data-dialog-close]") ||
      dialog;
    initial.focus({ preventScroll: true });

    function onKeyDown(event: KeyboardEvent) {
      if (!dialog) return;
      if (event.key === "Escape") {
        event.preventDefault();
        dismiss();
      }
      if (event.key !== "Tab") return;
      const controls = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href],button:enabled,input:enabled,[tabindex="0"]',
        ),
      ).filter(
        (node) => node.tabIndex >= 0 && node.getClientRects().length > 0,
      );
      const first = controls[0],
        last = controls.at(-1);
      if (!first || !last) return;
      if (
        !dialog.contains(document.activeElement) ||
        document.activeElement === (event.shiftKey ? first : last)
      ) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      root.style.overflow = overflow;
      resumeScroll();
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus({ preventScroll: true });
    };
  }, [pauseScroll, resumeScroll]);
  return dialogRef;
}
