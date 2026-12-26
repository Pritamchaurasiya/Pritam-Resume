"use client";

import type { ReactNode } from "react";
import { LazyMotion, MotionConfig } from "motion/react";
import features from "@/lib/motionFeatures";
import { useMotionPreference } from "./useMotionPreference";

// Keep layout projection and gesture code in the routes and dialogs using it.
// Importing features here also avoids a second fetch when a dialog opens.
export function MotionFeatures({ children }: { children: ReactNode }) {
  const reduced = useMotionPreference();
  return (
    <LazyMotion features={features}>
      <MotionConfig reducedMotion={reduced ? "always" : "user"}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
