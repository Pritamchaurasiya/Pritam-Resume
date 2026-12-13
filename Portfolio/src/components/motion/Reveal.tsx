"use client";
import { type ReactNode, useRef, useEffect } from "react";
import { useMotionPreference } from "./useMotionPreference";

export type RevealVariant = "rise" | "fade" | "scale";
interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  variant?: RevealVariant;
}

// Animate only visible items. Plain HTML stays fully readable before hydration,
// with scripting disabled and when a motion preference interrupts an animation.
export function Reveal({
  children,
  className,
  delay = 0,
  duration = 0.48,
  variant = "rise",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useMotionPreference();
  const seen = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (
      !el ||
      seen.current ||
      typeof IntersectionObserver === "undefined" ||
      !el.animate
    )
      return;
    if (
      reduced ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      seen.current = true;
      return;
    }
    let animation: Animation | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting) || seen.current) return;
        seen.current = true;
        observer.disconnect();
        const index = el.parentElement?.dataset.stagger;
        const stagger =
          index && el.parentElement && window.innerWidth >= 768
            ? Math.min(3, Array.from(el.parentElement.children).indexOf(el)) *
              Number(index)
            : 0;
        const transform =
          variant === "fade"
            ? "none"
            : variant === "scale"
              ? "scale(.975)"
              : "translateY(12px)";
        animation = el.animate(
          [
            { opacity: 0.76, transform },
            { opacity: 1, transform: "none" },
          ],
          {
            delay: 1000 * (delay + stagger),
            duration: duration * 1000,
            fill: "backwards",
            easing: "cubic-bezier(.2,.8,.25,1)",
          },
        );
      },
      { rootMargin: "0px 0px -4% 0px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      animation?.cancel();
    };
  }, [reduced, variant, delay, duration]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
export function RevealGroup({
  children,
  className,
  staggerDelay = 0.065,
}: Pick<RevealProps, "children" | "className"> & { staggerDelay?: number }) {
  return (
    <div className={className} data-stagger={staggerDelay}>
      {children}
    </div>
  );
}
export function RevealItem(props: Pick<RevealProps, "children" | "className">) {
  return <Reveal {...props} duration={0.44} />;
}
