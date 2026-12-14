export type ThemePresetId =
  | "editorial"
  | "charcoal"
  | "maroon"
  | "midnight"
  | "ocean"
  | "forest"
  | "sunset"
  | "custom";

export type BaseThemeMode = "editorial" | "charcoal";
export type CornerRadiusStyle = "soft" | "sharp" | "round";
export type FontScaleSize = "S" | "M" | "L";

export interface ThemePreset {
  readonly id: Exclude<ThemePresetId, "custom">;
  readonly label: string;
  readonly description: string;
  readonly baseTheme: BaseThemeMode;
  readonly accent: string;
  readonly accentHover: string;
  readonly accentSoft: string;
}

export interface PortfolioPreferences {
  readonly presetId: ThemePresetId;
  readonly baseTheme: BaseThemeMode;
  readonly accent: string;
  readonly radius: CornerRadiusStyle;
  readonly fontSize: FontScaleSize;
  readonly reduceMotion: boolean;
  readonly highContrast: boolean;
  readonly focusHighlight: boolean;
}

export const THEME_PRESETS: readonly ThemePreset[] = [
  {
    id: "editorial",
    label: "Warm Paper + Terracotta",
    description: "Default · light editorial paper",
    baseTheme: "editorial",
    accent: "#BB3D26",
    accentHover: "#9E321F",
    accentSoft: "#F9EAE5",
  },
  {
    id: "charcoal",
    label: "Deep Ink + Terracotta",
    description: "Dark ink · evening focus",
    baseTheme: "charcoal",
    accent: "#E7644C",
    accentHover: "#F27C66",
    accentSoft: "rgba(217, 78, 52, 0.16)",
  },
  {
    id: "maroon",
    label: "Royal Maroon",
    description: "Rich editorial plum & paper",
    baseTheme: "editorial",
    accent: "#6B2436",
    accentHover: "#541A29",
    accentSoft: "#F5E9EC",
  },
  {
    id: "midnight",
    label: "Midnight Ink + Ocean Blue",
    description: "Dark canvas · crisp azure",
    baseTheme: "charcoal",
    accent: "#0369A1",
    accentHover: "#0284C7",
    accentSoft: "rgba(56, 189, 248, 0.16)",
  },
  {
    id: "ocean",
    label: "Ocean Teal",
    description: "Fresh · calm engineering teal",
    baseTheme: "editorial",
    accent: "#0F766E",
    accentHover: "#115E59",
    accentSoft: "#E6F4F2",
  },
  {
    id: "forest",
    label: "Forest Sage",
    description: "Grounded · steady forest green",
    baseTheme: "editorial",
    accent: "#166534",
    accentHover: "#14532D",
    accentSoft: "#E8F5EC",
  },
  {
    id: "sunset",
    label: "Sunset Ember",
    description: "Warm · expressive copper orange",
    baseTheme: "editorial",
    accent: "#C2410C",
    accentHover: "#9A3412",
    accentSoft: "#FCEEE6",
  },
];

export const ACCENT_SWATCHES: readonly string[] = [
  "#BB3D26",
  "#6B2436",
  "#0F766E",
  "#166534",
  "#C2410C",
  "#1D4ED8",
  "#6D28D9",
];

export const DEFAULT_PREFERENCES: PortfolioPreferences = {
  presetId: "editorial",
  baseTheme: "editorial",
  accent: "#BB3D26",
  radius: "soft",
  fontSize: "M",
  reduceMotion: false,
  highContrast: false,
  focusHighlight: false,
};

export function findThemePreset(id: string): ThemePreset | undefined {
  return THEME_PRESETS.find((preset) => preset.id === id);
}
