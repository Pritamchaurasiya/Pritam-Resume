"use client";

import { useEffect } from "react";
import { isBackendEnabled, sendBeaconOrKeepalive } from "@/lib/api";

interface WebVitalsMetric {
  id: string;
  name: string;
  value: number;
  rating: "good" | "needs-improvement" | "poor";
  delta: number;
}

interface LayoutShiftEntry extends PerformanceEntry {
  hadRecentInput?: boolean;
  value?: number;
}

export function reportWebVitals(metric: WebVitalsMetric) {
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("event", metric.name, {
      value: Math.round(metric.name === "CLS" ? metric.value * 1000 : metric.value),
      event_category: "Web Vitals",
      event_label: metric.id,
      non_interaction: true,
    });
  }
  if (typeof window !== "undefined" && isBackendEnabled()) {
    sendBeaconOrKeepalive("/api/v1/analytics/vitals/", {
      metric_name: metric.name,
      value: metric.value,
      rating: metric.rating,
      path: window.location.pathname,
    });
  }
}

export function PerformanceMonitor() {
  useEffect(() => {
    if (typeof window === "undefined" || !("PerformanceObserver" in window)) return;

    const observers: PerformanceObserver[] = [];
    let latestLcp = 0;
    let totalCls = 0;
    let sent = false;

    const flushVitals = () => {
      if (sent || !isBackendEnabled()) return;
      sent = true;
      const path = window.location.pathname;
      if (latestLcp > 0) {
        sendBeaconOrKeepalive("/api/v1/analytics/vitals/", {
          metric_name: "LCP",
          value: Math.round(latestLcp * 100) / 100,
          rating: latestLcp <= 2500 ? "good" : latestLcp <= 4000 ? "needs-improvement" : "poor",
          path,
        });
      }
      if (totalCls > 0) {
        sendBeaconOrKeepalive("/api/v1/analytics/vitals/", {
          metric_name: "CLS",
          value: Math.round(totalCls * 10000) / 10000,
          rating: totalCls <= 0.1 ? "good" : totalCls <= 0.25 ? "needs-improvement" : "poor",
          path,
        });
      }
    };

    try {
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last) latestLcp = last.startTime;
      });
      lcpObserver.observe({ type: "largest-contentful-paint", buffered: true });
      observers.push(lcpObserver);
    } catch {
      // Browser does not support LCP entry type.
    }

    try {
      const clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const shift = entry as LayoutShiftEntry;
          if (!shift.hadRecentInput && typeof shift.value === "number") {
            totalCls += shift.value;
          }
        }
      });
      clsObserver.observe({ type: "layout-shift", buffered: true });
      observers.push(clsObserver);
    } catch {
      // Browser does not support layout-shift entry type.
    }

    const onVisibility = () => {
      if (document.visibilityState === "hidden") flushVitals();
    };
    window.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("visibilitychange", onVisibility);
      for (const observer of observers) {
        observer.disconnect();
      }
    };
  }, []);

  return null;
}
