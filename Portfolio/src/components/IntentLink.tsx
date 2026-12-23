"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";

// Static exports otherwise fetch a page and its chunks for every visible link.
export default function IntentLink({
  onPointerEnter,
  onPointerDown,
  onFocus,
  ...props
}: Omit<ComponentProps<typeof Link>, "prefetch">) {
  const [interested, setInterested] = useState(false);
  function prepare() {
    const connection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    if (connection?.saveData || connection?.effectiveType?.includes("2g"))
      return;
    setInterested(true);
  }
  return (
    <Link
      {...props}
      prefetch={interested ? null : false}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") prepare();
        onPointerEnter?.(e);
      }}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        if (!e.defaultPrevented && e.isPrimary && e.pointerType !== "mouse")
          prepare();
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) prepare();
        onFocus?.(e);
      }}
    />
  );
}
