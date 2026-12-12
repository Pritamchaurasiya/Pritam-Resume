export interface RgbColor {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

const HEX_SHORT_RE = /^#?([0-9a-fA-F]{3})$/;
const HEX_FULL_RE = /^#?([0-9a-fA-F]{6})$/;

/**
 * Normalizes a 3-digit or 6-digit hex color string to `#RRGGBB`, returning a safe
 * fallback when malformed.
 */
export function normalizeHex(input: string, fallback = "#D94E34"): string {
  const shortMatch = input.trim().match(HEX_SHORT_RE);
  if (shortMatch?.[1]) {
    const [r, g, b] = shortMatch[1].split("");
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  const fullMatch = input.trim().match(HEX_FULL_RE);
  if (fullMatch?.[1]) {
    return `#${fullMatch[1]}`.toUpperCase();
  }
  return fallback;
}

export function hexToRgb(hex: string): RgbColor {
  const clean = normalizeHex(hex).slice(1);
  const value = Number.parseInt(clean, 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

export function relativeLuminance(rgb: RgbColor): number {
  const transform = (channel: number) => {
    const srgb = channel / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * transform(rgb.r) + 0.7152 * transform(rgb.g) + 0.0722 * transform(rgb.b);
}

/**
 * Calculates WCAG 2.2 contrast ratio between two hex colors (from 1 to 21).
 */
export function wcagContrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = relativeLuminance(hexToRgb(foregroundHex));
  const l2 = relativeLuminance(hexToRgb(backgroundHex));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Adjusts a hex color lightness toward black (`factor < 0`) or white (`factor > 0`)
 * for accessible hover and tint surface derivation.
 */
export function shadeHex(hex: string, factor: number): string {
  const { r, g, b } = hexToRgb(hex);
  const mix = (channel: number) => {
    if (factor < 0) {
      return Math.max(0, Math.round(channel * (1 + factor)));
    }
    return Math.min(255, Math.round(channel + (255 - channel) * factor));
  };
  const toHex = (value: number) => value.toString(16).padStart(2, "0");
  return `#${toHex(mix(r))}${toHex(mix(g))}${toHex(mix(b))}`.toUpperCase();
}

export function hexToRgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  const clamped = Math.max(0, Math.min(1, alpha));
  return `rgba(${r}, ${g}, ${b}, ${clamped})`;
}
