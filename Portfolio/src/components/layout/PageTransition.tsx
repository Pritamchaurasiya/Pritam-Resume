"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

// Keep the same wrapper when motion preferences change so form state survives.
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  return (
    <div key={pathname} className="route-entry">
      {children}
    </div>
  );
}
