"use client";

import { useSyncExternalStore } from "react";

export interface ApiSuccess<T> {
  readonly ok: true;
  readonly status: number;
  readonly data: T;
}

export interface ApiFailure {
  readonly ok: false;
  readonly status: number;
  readonly error: string;
}

export type ApiResult<T> = ApiSuccess<T> | ApiFailure;

const ENV_API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");

function noopSubscribe(): () => void {
  return () => {};
}

/**
 * Resolves the active Django backend base URL.
 * - Uses NEXT_PUBLIC_API_URL when configured at build time.
 * - Automatically detects single-origin Django ASGI serving on port 8000.
 * - Returns "" in static-only builds and jsdom tests so offline fallbacks run cleanly.
 */
export function getApiBaseUrl(): string {
  if (ENV_API_BASE) return ENV_API_BASE;
  if (typeof window !== "undefined") {
    if (window.location.port === "8000") {
      return window.location.origin;
    }
    const override = document.documentElement.dataset.apiUrl;
    if (override) {
      return override.replace(/\/+$/, "");
    }
  }
  return "";
}

export function isBackendEnabled(): boolean {
  return getApiBaseUrl().length > 0;
}

/**
 * Hydration-safe React hook returning the current Django API base URL.
 */
export function useApiBaseUrl(): string {
  return useSyncExternalStore(noopSubscribe, getApiBaseUrl, () => ENV_API_BASE);
}

export function getResumePdfUrl(download = true): string {
  const base = getApiBaseUrl();
  const suffix = download ? "?download=1" : "";
  return base ? `${base}/api/v1/resume/pdf/${suffix}` : `/api/v1/resume/pdf/${suffix}`;
}

export function getJsonResumeUrl(): string {
  const base = getApiBaseUrl();
  return base ? `${base}/api/v1/resume/json-resume/` : "/api/v1/resume/json-resume/";
}

export function getResumeQrUrl(): string {
  const base = getApiBaseUrl();
  return base ? `${base}/api/v1/resume/qr/` : "/api/v1/resume/qr/";
}

export function toWebSocketUrl(apiBase: string, path: string): string | null {
  if (!apiBase) return null;
  try {
    const parsed = new URL(apiBase);
    if (parsed.hostname === "api.invalid") return null;
    if (parsed.protocol === "https:") {
      parsed.protocol = "wss:";
    } else if (parsed.protocol === "http:") {
      parsed.protocol = "ws:";
    } else {
      return null;
    }
    parsed.pathname = path.startsWith("/") ? path : `/${path}`;
    parsed.search = "";
    parsed.hash = "";
    return parsed.toString();
  } catch {
    return null;
  }
}

export function generateIdempotencyKey(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: "GET" | "POST";
    body?: unknown;
    timeoutMs?: number;
    headers?: Record<string, string>;
  } = {},
): Promise<ApiResult<T>> {
  const base = getApiBaseUrl();
  if (!base) {
    return { ok: false, status: 0, error: "Backend API is not configured." };
  }

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? 15000;
  const timer = typeof window !== "undefined" ? window.setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const response = await fetch(`${base}${path}`, {
      method: options.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") ?? "";
    const parsed = contentType.includes("application/json")
      ? ((await response.json()) as Record<string, unknown>)
      : null;

    if (!response.ok) {
      const errMsg =
        (parsed &&
          typeof parsed.error === "object" &&
          parsed.error !== null &&
          "message" in parsed.error &&
          String((parsed.error as Record<string, unknown>).message)) ||
        (parsed && typeof parsed.detail === "string" && parsed.detail) ||
        `Request failed (${response.status})`;
      return { ok: false, status: response.status, error: errMsg };
    }

    return { ok: true, status: response.status, data: (parsed ?? {}) as T };
  } catch (err) {
    const message = err instanceof Error && err.name === "AbortError"
      ? "Backend request timed out."
      : "Backend unreachable.";
    return { ok: false, status: 0, error: message };
  } finally {
    if (timer !== null && typeof window !== "undefined") {
      window.clearTimeout(timer);
    }
  }
}

export function sendBeaconOrKeepalive(path: string, payload: Record<string, unknown>): void {
  const base = getApiBaseUrl();
  if (!base || typeof window === "undefined") return;
  const url = `${base}${path}`;
  const jsonBody = JSON.stringify(payload);

  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([jsonBody], { type: "application/json" });
      if (navigator.sendBeacon(url, blob)) return;
    }
    void fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: jsonBody,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Telemetry must never disrupt UI interactions.
  }
}

// A redirect, a proxy HTML response or a honeypot 202 is not a receipt.
export function isIntakeReceipt(status: number, id: unknown): id is string {
  return (status === 200 || status === 201) && typeof id === "string" && /^[a-zA-Z0-9-]{6,64}$/.test(id);
}

export interface ContactInquiryResponse {
  readonly delivery_ticket?: string;
  readonly duplicate: boolean;
  readonly message: string;
  readonly inquiry: {
    readonly id: string;
  };
}

export interface NewsletterResponse {
  readonly status: string;
  readonly message: string;
}

export interface RemoteLeaderboardEntry {
  readonly id: string;
  readonly game_id: string;
  readonly player_alias: string;
  readonly score: number;
  readonly accuracy: number | null;
  readonly avg_reaction_ms: number | null;
  readonly rank_label: string;
  readonly mode: "daily" | "arcade";
  readonly seed_date: string;
  readonly created_at: string;
}

export interface AssistantApiResponse {
  readonly text: string;
  readonly detected_lang: "en" | "hi";
  readonly links?: Array<{ label: string; href: string; external?: boolean }>;
  readonly source: string;
  readonly latency_ms: number;
}
