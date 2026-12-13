"use client";

import { lazy } from "react";
import { usePortfolioUI } from "../providers/PortfolioProviders";
import { DeferredPanel } from "../DeferredPanel";

const Palette = lazy(() =>
  import("../CommandPalette").then((module) => ({
    default: module.CommandPalette,
  })),
);
const Guide = lazy(() =>
  import("../AIAssistantDrawer").then((module) => ({
    default: module.AIAssistantDrawer,
  })),
);
const Keys = lazy(() =>
  import("./KeyboardShortcutsDialog").then((module) => ({
    default: module.KeyboardShortcutsDialog,
  })),
);
const Themes = lazy(() =>
  import("./ThemeStudioDialog").then((module) => ({
    default: module.ThemeStudioDialog,
  })),
);

export function OptionalTools() {
  const ui = usePortfolioUI();
  return (
    <>
      <DeferredPanel
        open={ui.paletteOpen}
        close={() => ui.setPaletteOpen(false)}
      >
        <Palette />
      </DeferredPanel>
      <DeferredPanel
        open={ui.assistantOpen}
        close={() => ui.setAssistantOpen(false)}
      >
        <Guide />
      </DeferredPanel>
      <DeferredPanel
        open={ui.shortcutsOpen}
        close={() => ui.setShortcutsOpen(false)}
      >
        <Keys />
      </DeferredPanel>
      <DeferredPanel
        open={ui.themeStudioOpen}
        close={() => ui.setThemeStudioOpen(false)}
      >
        <Themes />
      </DeferredPanel>
    </>
  );
}
