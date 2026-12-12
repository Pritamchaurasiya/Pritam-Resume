"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Search, MessageSquare, Menu, Moon, Palette, Sun, Volume2, VolumeX, X } from "lucide-react";
import { primaryNav } from "@/data/navigation";
import { portfolio } from "@/data/portfolio";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { ScrollProgressBar } from "@/components/layout/ScrollProgressBar";

const CORE_TOP_LINKS = [
  { label: "Work", href: "/work/" },
  { label: "Blog", href: "/blog/" },
  { label: "Approach", href: "/approach/" },
  { label: "About", href: "/about/" },
  { label: "Contact", href: "/contact/" },
] as const;

function isActiveRoute(pathname: string, href: string): boolean {
  const cleanPath = pathname.replace(/\/+$/, "") || "/";
  const cleanHref = href.replace(/\/+$/, "") || "/";
  if (cleanHref === "/") return cleanPath === "/";
  return cleanPath === cleanHref || cleanPath.startsWith(`${cleanHref}/`);
}

export function Navbar() {
  const pathname = usePathname() || "/";
  const [drawerOpenedPath, setDrawerOpenedPath] = useState<string | null>(null);
  const drawerOpen = drawerOpenedPath === pathname;

  const {
    theme,
    toggleTheme,
    soundEnabled,
    toggleSound,
    playSound,
    setPaletteOpen,
    setAssistantOpen,
    setThemeStudioOpen,
  } = usePortfolioUI();
  const { pauseScroll, resumeScroll } = useSmoothScroll();

  useEffect(() => {
    if (!drawerOpen) return;
    pauseScroll();
    const opener = document.activeElement;
    const drawer = document.getElementById("mobile-nav-drawer");
    const controls = drawer?.querySelectorAll<HTMLElement>("button, a[href]");
    const first = controls?.[0];
    const last = controls?.[controls.length - 1];
    first?.focus();
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = () => { if (desktop.matches) setDrawerOpenedPath(null); };
    desktop.addEventListener("change", closeOnDesktop);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpenedPath(null);
        if (opener instanceof HTMLElement) opener.focus();
      }
      if (event.key === "Tab" && document.activeElement === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      resumeScroll();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen, pauseScroll, resumeScroll]);

  return (
    <>
      <header className="no-print sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md">
        <div className="editorial-container flex h-16 items-center justify-between gap-4">
          {/* Left: lowercase wordmark */}
          <Link
            href="/"
            onClick={() => playSound("tick")}
            aria-label={`${portfolio.identity.fullName} — Home`}
            className="inline-flex items-baseline gap-1.5 text-lg font-semibold tracking-tight text-[var(--text)] transition hover:text-[var(--accent)]"
          >
            <span className="brand">pritam<span>.</span></span>
          </Link>

          {/* Center: Work, Approach, About, Contact */}
          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {CORE_TOP_LINKS.map((item) => {
              const active = isActiveRoute(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => playSound("tick")}
                  aria-current={active ? "page" : undefined}
                  className={`relative rounded-full px-3.5 py-1.5 text-sm transition ${
                    active
                      ? "font-medium text-[var(--text)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[var(--accent-soft)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: ⌘K + Talk to Guide with live pulse dot + compact prefs */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette (Ctrl+K or Cmd+K)"
              title="Command palette (⌘K)"
              className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 font-mono text-xs text-[var(--text)] transition hover:border-[var(--accent)]"
            >
              <Search className="sm:hidden" aria-hidden="true" size={16} /><span className="hidden sm:inline">⌘K</span>
            </button>

            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              aria-label="Talk to Guide (Press N)"
              title="Portfolio Guide (N)"
              className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 sm:px-3.5 text-xs font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
            >
              <MessageSquare className="sm:hidden" aria-hidden="true" size={16} /><span className="relative hidden sm:flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent)]" />
              </span>
              <span className="hidden sm:inline">Talk to Guide</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? "Turn UI sound effects off" : "Turn UI sound effects on"}
              title={soundEnabled ? "Sound: ON" : "Sound: OFF"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition hover:text-[var(--text)]"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setThemeStudioOpen(true)}
              aria-label="Open Theme Studio (Shift+T)"
              title="Theme Studio (Shift+T)"
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--text)] sm:inline-flex"
            >
              <Palette className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "editorial"
                  ? "Switch to dark ink theme"
                  : "Switch to light warm paper theme"
              }
              title={theme === "editorial" ? "Dark mode (T)" : "Light mode (T)"}
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition hover:text-[var(--text)] sm:inline-flex"
            >
              {theme === "editorial" ? (
                <Moon className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                playSound("open");
                setDrawerOpenedPath(pathname);
              }}
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
        <ScrollProgressBar />
      </header>

      {drawerOpen && (
        <div
          className="no-print fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setDrawerOpenedPath(null)}
            aria-hidden="true"
          />
          <div
            id="mobile-nav-drawer" data-lenis-prevent=""
            className="fixed inset-y-0 right-0 flex w-76 max-w-[85vw] flex-col justify-between overflow-y-auto overscroll-contain border-l border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
          >
            <div>
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                <span className="font-mono text-xs tracking-wider text-[var(--text-secondary)] uppercase">
                  Navigation
                </span>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setDrawerOpenedPath(null)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Mobile" className="mt-5 flex flex-col gap-1.5">
                {primaryNav.map((item) => {
                  const active = isActiveRoute(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => {
                        playSound("tick");
                        setDrawerOpenedPath(null);
                      }}
                      className={`flex items-center justify-between rounded-xl px-4 py-3 text-base transition ${
                        active
                          ? "bg-[var(--accent-soft)] font-semibold text-[var(--text)]"
                          : "text-[var(--text)] hover:bg-[var(--bg)]"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-xs text-[var(--text-secondary)]">
                        {item.href}
                      </span>
                    </Link>
                  );
                })}
                <Link
                  href="/games/"
                  onClick={() => {
                    playSound("tick");
                    setDrawerOpenedPath(null);
                  }}
                  className="flex items-center justify-between rounded-xl px-4 py-3 text-base text-[var(--text)] hover:bg-[var(--bg)]"
                >
                  <span>Games Arcade</span>
                  <span className="font-mono text-xs text-[var(--text-secondary)]">/games/</span>
                </Link>
              </nav>
            </div>

            <div className="space-y-2 border-t border-[var(--border)] pt-4">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpenedPath(null);
                  setAssistantOpen(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white"
              >
                <span className="h-2 w-2 rounded-full bg-white" aria-hidden="true" />
                <span>Talk to Guide</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDrawerOpenedPath(null);
                  setThemeStudioOpen(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-xs font-medium text-[var(--text)]"
              >
                <Palette className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>Theme Studio</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-xs font-medium text-[var(--text)]"
              >
                {theme === "editorial" ? (
                  <>
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Switch to Dark Mode</span>
                  </>
                ) : (
                  <>
                    <Sun className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>Switch to Warm Paper</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
