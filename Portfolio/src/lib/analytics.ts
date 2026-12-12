import { isBackendEnabled, sendBeaconOrKeepalive } from "@/lib/api";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export const GA_TRACKING_ID = process.env.NEXT_PUBLIC_GA_ID || "";

export function pageview(url: string) {
  if (typeof window !== "undefined" && window.gtag && GA_TRACKING_ID) {
    window.gtag("config", GA_TRACKING_ID, {
      page_path: url,
    });
  }
  if (typeof window !== "undefined" && isBackendEnabled()) {
    sendBeaconOrKeepalive("/api/v1/analytics/events/", {
      event_name: "pageview",
      category: "navigation",
      path: url,
      viewport_width: window.innerWidth,
    });
  }
}

export function event({
  action,
  category,
  label,
  value,
}: {
  action: string;
  category: string;
  label?: string;
  value?: number;
}) {
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("event", action, {
      event_category: category,
      event_label: label,
      value,
    });
  }
  if (typeof window !== "undefined" && isBackendEnabled()) {
    sendBeaconOrKeepalive("/api/v1/analytics/events/", {
      event_name: action,
      category,
      label: label ?? "",
      value: value ?? null,
      path: window.location.pathname,
      viewport_width: window.innerWidth,
    });
  }
}

export function trackEvent(eventName: string, eventData?: Record<string, unknown>) {
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("event", eventName, eventData);
  }
  if (typeof window !== "undefined" && isBackendEnabled()) {
    const labelVal = eventData ? Object.values(eventData)[0] : "";
    sendBeaconOrKeepalive("/api/v1/analytics/events/", {
      event_name: eventName,
      category: "interaction",
      label: typeof labelVal === "string" ? labelVal.slice(0, 160) : "",
      path: window.location.pathname,
      viewport_width: window.innerWidth,
    });
  }
}

export const trackInteraction = {
  projectView: (projectName: string) => trackEvent("project_view", { project_name: projectName }),
  blogView: (articleTitle: string) => trackEvent("article_view", { article_title: articleTitle }),
  contactClick: (method: "email" | "github" | "linkedin") =>
    trackEvent("contact_click", { contact_method: method }),
  downloadResume: () => trackEvent("resume_download"),
  gamePlay: (gameName: string) => trackEvent("game_play", { game_name: gameName }),
  externalLink: (url: string, linkText: string) =>
    trackEvent("external_link_click", { url, link_text: linkText }),
  themeToggle: (theme: string) => trackEvent("theme_toggle", { theme }),
};

export function checkAnalyticsConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem("analytics_consent") === "true";
  } catch {
    return false;
  }
}

export function setAnalyticsConsent(consent: boolean) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem("analytics_consent", String(consent));
  } catch {
    // Ignore storage errors.
  }
  if (window.gtag) {
    window.gtag("consent", "update", {
      analytics_storage: consent ? "granted" : "denied",
    });
  }
}
