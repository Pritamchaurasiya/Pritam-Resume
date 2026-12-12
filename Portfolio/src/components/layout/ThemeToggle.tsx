"use client";

import { Sun, Moon } from "lucide-react";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";

export function ThemeToggle() {
  const { theme, toggleTheme } = usePortfolioUI();
  const isLight = theme === "editorial";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="group relative h-10 w-10 rounded-full border border-[var(--border)] bg-[var(--surface)] transition-all hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]"
      aria-label={`Switch to ${isLight ? "dark" : "light"} theme`}
    >
      <div className="absolute inset-0 flex items-center justify-center">
        <Sun
          className={`h-5 w-5 text-[var(--accent)] transition-all duration-300 ${
            isLight ? "rotate-0 scale-100 opacity-100" : "rotate-90 scale-0 opacity-0"
          }`}
          aria-hidden="true"
        />
        <Moon
          className={`absolute h-5 w-5 text-[var(--accent)] transition-all duration-300 ${
            !isLight ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"
          }`}
          aria-hidden="true"
        />
      </div>
    </button>
  );
}
