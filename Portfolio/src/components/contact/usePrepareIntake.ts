"use client";

import { useRef } from "react";
import { getApiBaseUrl } from "@/lib/api";

// Start the sleeping API once, while the visitor types. This check is independent
// of submission and never receives form values or sends credentials.
export function usePrepareIntake() {
  const started = useRef(false);
  return () => {
    if (started.current || navigator.onLine === false) return;
    const base = getApiBaseUrl();
    if (!base) return;
    started.current = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 75_000);
    void fetch(base + "/healthz/", {
      method: "HEAD",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: controller.signal,
    })
      .catch(() => undefined)
      .finally(() => window.clearTimeout(timer));
  };
}
