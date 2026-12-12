import { describe, expect, it } from "vitest";
import { hexToRgb, normalizeHex, shadeHex, wcagContrastRatio } from "@/lib/color";

describe("color utilities", () => {
  it("normalizes 3-digit and 6-digit hex strings and handles invalid input safely", () => {
    expect(normalizeHex("#abc")).toBe("#AABBCC");
    expect(normalizeHex("d94e34")).toBe("#D94E34");
    expect(normalizeHex("not-hex", "#111111")).toBe("#111111");
  });

  it("computes RGB channels and accurate WCAG 2.2 luminance ratios", () => {
    expect(hexToRgb("#FFFFFF")).toEqual({ r: 255, g: 255, b: 255 });
    expect(hexToRgb("#000000")).toEqual({ r: 0, g: 0, b: 0 });
    expect(wcagContrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 2);
    expect(wcagContrastRatio("#141311", "#FAF9F6")).toBeGreaterThan(15);
  });

  it("derives darker and lighter shade variants cleanly", () => {
    expect(shadeHex("#808080", -0.5)).toBe("#404040");
    expect(shadeHex("#000000", 1)).toBe("#FFFFFF");
  });
});
