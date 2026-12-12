// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  apiRequest,
  generateIdempotencyKey,
  getApiBaseUrl,
  getJsonResumeUrl,
  getResumePdfUrl,
  isBackendEnabled,
} from "./api";

afterEach(() => {
  delete document.documentElement.dataset.apiUrl;
  vi.restoreAllMocks();
});

describe("Django API client helper", () => {
  it("disables backend calls cleanly when unconfigured in jsdom", () => {
    expect(getApiBaseUrl()).toBe("");
    expect(isBackendEnabled()).toBe(false);
    expect(getResumePdfUrl(true)).toBe("/api/v1/resume/pdf/?download=1");
    expect(getJsonResumeUrl()).toBe("/api/v1/resume/json-resume/");
  });

  it("uses dataset.apiUrl override and parses JSON success/error envelopes", async () => {
    document.documentElement.dataset.apiUrl = "http://127.0.0.1:8000/";
    expect(getApiBaseUrl()).toBe("http://127.0.0.1:8000");
    expect(isBackendEnabled()).toBe(true);
    expect(getResumePdfUrl(true)).toBe("http://127.0.0.1:8000/api/v1/resume/pdf/?download=1");

    const key = generateIdempotencyKey("test");
    expect(key.startsWith("test-")).toBe(true);

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ status: "ok" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );

    const okRes = await apiRequest<{ status: string }>("/healthz/");
    expect(okRes.ok).toBe(true);
    if (okRes.ok) {
      expect(okRes.data.status).toBe("ok");
    }

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({ error: { code: "invalid", message: "Validation failed." } }),
        {
          status: 400,
          headers: { "content-type": "application/json" },
        },
      ),
    );

    const errRes = await apiRequest("/api/v1/contact/inquiries/", { method: "POST", body: {} });
    expect(errRes.ok).toBe(false);
    if (!errRes.ok) {
      expect(errRes.status).toBe(400);
      expect(errRes.error).toBe("Validation failed.");
    }
  });
});
