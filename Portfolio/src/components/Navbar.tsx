"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  ArrowRight,
  Search,
  MessageSquare,
  Menu,
  Moon,
  Palette,
  Sun,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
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
  const trigger = useRef<HTMLButtonElement>(null);
  const close = () => {
    setDrawerOpenedPath(null);
    trigger.current?.focus({ preventScroll: true });
  };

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
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    const drawer = document.getElementById("mobile-nav-drawer");
    const controls = drawer?.querySelectorAll<HTMLElement>("button, a[href]");
    const first = controls?.[0];
    const last = controls?.[controls.length - 1];
    first?.focus();
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = () => {
      if (desktop.matches) setDrawerOpenedPath(null);
    };
    desktop.addEventListener("change", closeOnDesktop);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
      }
      if (
        event.key === "Tab" &&
        document.activeElement === (event.shiftKey ? first : last)
      ) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      root.style.overflow = overflow;
      resumeScroll();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen, pauseScroll, resumeScroll]);

  return (
    <>
      <header className="masthead no-print sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md">
        <div className="editorial-container flex h-16 items-center justify-between gap-4">
          {/* Left: lowercase wordmark */}
          <Link
            href="/"
            onClick={() => playSound("tick")}
            aria-label={`${portfolio.identity.fullName} — Home`}
            className="inline-flex items-baseline gap-1.5 text-lg font-semibold tracking-tight text-[var(--text)] transition hover:text-[var(--accent)]"
          >
            <span className="brand">
              pritam<span>.</span>
            </span>
          </Link>

          {/* Center: Work, Approach, About, Contact */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 lg:flex"
          >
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
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-full bg-[var(--accent-soft)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: ⌘K + Talk to Guide with live pulse dot + compact prefs */}
          <div className="nav-tools flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette (Ctrl+K or Cmd+K)"
              title="Command palette (⌘K)"
              className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 font-mono text-xs text-[var(--text)] transition hover:border-[var(--accent)]"
            >
              <Search aria-hidden="true" size={16} />
              <span className="hidden xl:inline">⌘K</span>
            </button>

            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              aria-label="Talk to Guide (Press N)"
              title="Portfolio Guide (N)"
              className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 sm:px-3.5 text-xs font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
            >
              <MessageSquare
                className="sm:hidden"
                aria-hidden="true"
                size={16}
              />
              <span
                className="relative hidden sm:flex h-2 w-2"
                aria-hidden="true"
              >
                <span className="absolute inline-flex inset-[-3px] rounded-full bg-[var(--accent-soft)]" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent)]" />
              </span>
              <span className="hidden sm:inline">Talk to Guide</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              aria-label={
                soundEnabled
                  ? "Turn UI sound effects off"
                  : "Turn UI sound effects on"
              }
              title={soundEnabled ? "Sound: ON" : "Sound: OFF"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition hover:text-[var(--text)]"
            >
              {soundEnabled ? (
                <Volume2
                  className="h-4 w-4 text-[var(--accent)]"
                  aria-hidden="true"
                />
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
              className="mode-switch inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition hover:text-[var(--text)]"
            >
              {theme === "editorial" ? (
                <Moon className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Sun
                  className="h-4 w-4 text-[var(--accent)]"
                  aria-hidden="true"
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                playSound("open");
                setDrawerOpenedPath(pathname);
              }}
              ref={trigger}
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
          className="mobile-sheet no-print fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={close}
            aria-hidden="true"
          />
          <div
            id="mobile-nav-drawer"
            data-lenis-prevent=""
            className="fixed inset-y-0 right-0 flex w-[380px] max-w-[94vw] flex-col overflow-y-auto overscroll-contain border-l border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
          >
            <div>
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                <span className="font-mono text-xs tracking-wider text-[var(--text-secondary)] uppercase">
                  Navigation
                </span>
                <button
                  type="button"
                  autoFocus
                  onClick={close}
                  aria-label="Close navigation menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Mobile" className="menu-list">
                <Link href="/request/" className="menu-quote" onClick={close}>
                  Request a website <ArrowUpRight size={19} />
                </Link>
                {[
                  "/work/",
                  "/resume/",
                  "/about/",
                  "/blog/",
                  "/approach/",
                  "/contact/",
                ].map((href) => {
                  const item = primaryNav.find((link) => link.href === href)!;
                  return (
                    <Link
                      key={href}
                      href={href}
                      aria-current={
                        isActiveRoute(pathname, href) ? "page" : undefined
                      }
                      onClick={() => {
                        playSound("tick");
                        close();
                      }}
                    >
                      {item.label}
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  );
                })}
                <div className="menu-extra">
                  {[
                    "/letter/",
                    "/now/",
                    "/notes/",
                    "/playground/",
                    "/uses/",
                    "/games/",
                  ].map((href) => (
                    <Link
                      key={href}
                      href={href}
                      onClick={close}
                      aria-current={
                        isActiveRoute(pathname, href) ? "page" : undefined
                      }
                    >
                      {primaryNav.find((link) => link.href === href)?.label ??
                        "Games Arcade"}
                    </Link>
                  ))}
                </div>
              </nav>
            </div>
            <div className="menu-tools">
              <button
                type="button"
                onClick={() => {
                  close();
                  setAssistantOpen(true);
                }}
              >
                <MessageSquare size={16} aria-hidden="true" /> Talk to Guide
              </button>
              <button
                type="button"
                onClick={() => {
                  close();
                  setThemeStudioOpen(true);
                }}
              >
                <Palette size={16} aria-hidden="true" /> Theme Studio
              </button>
              <button type="button" onClick={toggleTheme}>
                {theme === "editorial" ? (
                  <>
                    <Moon size={16} /> Dark mode
                  </>
                ) : (
                  <>
                    <Sun size={16} /> Light mode
                  </>
                )}
              </button>
              <button
                type="button"
                aria-pressed={soundEnabled}
                onClick={toggleSound}
              >
                {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}{" "}
                Sound {soundEnabled ? "on" : "off"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
