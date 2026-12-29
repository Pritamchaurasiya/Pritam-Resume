"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Command } from "cmdk";
import {
  BookOpen,
  Check,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  Gamepad2,
  Home,
  Info,
  Keyboard,
  Layers,
  Mail,
  MessageSquare,
  Palette,
  QrCode,
  Search,
  Sparkles,
  SunMoon,
  Volume2,
  Wrench,
  X,
} from "lucide-react";
import { portfolio } from "@/data/portfolio";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";

interface CommandItemConfig {
  readonly id: string;
  readonly label: string;
  readonly hint: string;
  readonly group: string;
  readonly keywords: string;
  readonly icon: React.ComponentType<{ className?: string }>;
  readonly perform: () => void;
}

function CommandPaletteDialog() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const lastFocusedElementRef = useRef<HTMLElement | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const {
    setPaletteOpen,
    setAssistantOpen,
    setShortcutsOpen,
    setThemeStudioOpen,
    toggleTheme,
    toggleSound,
    theme,
    soundEnabled,
    playSound,
  } = usePortfolioUI();
  const { pauseScroll, resumeScroll } = useSmoothScroll();

  useEffect(() => {
    pauseScroll();
    lastFocusedElementRef.current = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      resumeScroll();
      window.clearTimeout(timer);
      const lastFocused = lastFocusedElementRef.current;
      if (lastFocused && document.body.contains(lastFocused)) {
        lastFocused.focus({ preventScroll: true });
      }
    };
  }, [pauseScroll, resumeScroll]);

  const items: CommandItemConfig[] = useMemo(
    () => [
      {
        id: "home",
        label: "Go to Home",
        hint: "/",
        group: "Navigate",
        keywords: "home index landing main",
        icon: Home,
        perform: () => {
          setPaletteOpen(false);
          router.push("/");
        },
      },
      {
        id: "work",
        label: "Open Work",
        hint: "/work",
        group: "Navigate",
        keywords: "projects learninghub work portfolio",
        icon: Layers,
        perform: () => {
          setPaletteOpen(false);
          router.push("/work/");
        },
      },
      {
        id: "blog",
        label: "Open Blog",
        hint: "/blog",
        group: "Navigate",
        keywords: "blog articles writing learninghub dev tools rss",
        icon: FileText,
        perform: () => {
          setPaletteOpen(false);
          router.push("/blog/");
        },
      },
      {
        id: "about",
        label: "Open About",
        hint: "/about",
        group: "Navigate",
        keywords: "bio background education pritam",
        icon: Info,
        perform: () => {
          setPaletteOpen(false);
          router.push("/about/");
        },
      },
      {
        id: "approach",
        label: "Open Approach",
        hint: "/approach",
        group: "Navigate",
        keywords: "process methodology discover design build improve 19 steps",
        icon: Sparkles,
        perform: () => {
          setPaletteOpen(false);
          router.push("/approach/");
        },
      },
      {
        id: "resume",
        label: "Open Résumé",
        hint: "/resume",
        group: "Navigate",
        keywords: "cv printable resume pdf skills",
        icon: FileText,
        perform: () => {
          setPaletteOpen(false);
          router.push("/resume/");
        },
      },
      {
        id: "qr",
        label: "Open QR & Share Studio",
        hint: "/qr",
        group: "Navigate",
        keywords: "qr code scan share card vcard poster business card download print",
        icon: QrCode,
        perform: () => {
          setPaletteOpen(false);
          router.push("/qr/");
        },
      },
      {
        id: "contact",
        label: "Open Contact",
        hint: "/contact",
        group: "Navigate",
        keywords: "email contact message social",
        icon: Mail,
        perform: () => {
          setPaletteOpen(false);
          router.push("/contact/");
        },
      },
      {
        id: "games",
        label: "Open Games Arcade",
        hint: "/games",
        group: "Navigate",
        keywords: "arcade reaction memory orbit dodge games",
        icon: Gamepad2,
        perform: () => {
          setPaletteOpen(false);
          router.push("/games/");
        },
      },
      {
        id: "colophon",
        label: "Open Colophon",
        hint: "/colophon",
        group: "Navigate",
        keywords: "colophon tech stack architecture palette cli terminal",
        icon: Info,
        perform: () => {
          setPaletteOpen(false);
          router.push("/colophon/");
        },
      },
      {
        id: "letter",
        label: "Open Letter",
        hint: "/letter",
        group: "Navigate",
        keywords: "letter personal manifesto pritam principles",
        icon: Mail,
        perform: () => {
          setPaletteOpen(false);
          router.push("/letter/");
        },
      },
      {
        id: "now",
        label: "Open Now",
        hint: "/now",
        group: "Navigate",
        keywords: "now focus learning current",
        icon: Clock,
        perform: () => {
          setPaletteOpen(false);
          router.push("/now/");
        },
      },
      {
        id: "uses",
        label: "Open Uses",
        hint: "/uses",
        group: "Navigate",
        keywords: "uses setup tools vscode git docker",
        icon: Wrench,
        perform: () => {
          setPaletteOpen(false);
          router.push("/uses/");
        },
      },
      {
        id: "notes",
        label: "Open Notes",
        hint: "/notes",
        group: "Navigate",
        keywords: "notes learning log snippets thoughts",
        icon: BookOpen,
        perform: () => {
          setPaletteOpen(false);
          router.push("/notes/");
        },
      },
      {
        id: "playground",
        label: "Open Playground",
        hint: "/playground",
        group: "Navigate",
        keywords: "playground pomodoro contrast json converter tools terminal",
        icon: Wrench,
        perform: () => {
          setPaletteOpen(false);
          router.push("/playground/");
        },
      },
      {
        id: "reply",
        label: "Request a WhatsApp reply",
        hint: "Short form",
        group: "Connect",
        keywords: "whatsapp message website estimate quote phone enquiry",
        icon: MessageSquare,
        perform: () => {
          setPaletteOpen(false);
          router.push("/request/?via=whatsapp");
        },
      },
      {
        id: "github",
        label: "View GitHub",
        hint: "External",
        group: "Connect",
        keywords: "github code repos learning_hub",
        icon: ExternalLink,
        perform: () => {
          setPaletteOpen(false);
          const githubWindow = window.open(portfolio.contact.githubUrl, "_blank");
          if (githubWindow) githubWindow.opener = null;
        },
      },
      {
        id: "linkedin",
        label: "View LinkedIn",
        hint: "External",
        group: "Connect",
        keywords: "linkedin profile career",
        icon: ExternalLink,
        perform: () => {
          setPaletteOpen(false);
          const linkedinWindow = window.open(portfolio.contact.linkedinUrl, "_blank");
          if (linkedinWindow) linkedinWindow.opener = null;
        },
      },
      {
        id: "copy-email",
        label: copiedEmail ? `Copied ${portfolio.contact.email}` : "Copy email",
        hint: portfolio.contact.email,
        group: "Actions",
        keywords: "copy email clipboard mail",
        icon: copiedEmail ? Check : Copy,
        perform: () => {
          if (navigator.clipboard?.writeText) {
            void navigator.clipboard.writeText(portfolio.contact.email);
          }
          playSound("confirm");
          setCopiedEmail(true);
        },
      },
      {
        id: "open-guide",
        label: "Open Portfolio Guide",
        hint: "Shortcut N",
        group: "Actions",
        keywords: "assistant guide help hindi english chat",
        icon: MessageSquare,
        perform: () => {
          setPaletteOpen(false);
          setAssistantOpen(true);
        },
      },
      {
        id: "keyboard-shortcuts",
        label: "Keyboard shortcuts",
        hint: "Shortcut ?",
        group: "Actions",
        keywords: "shortcuts keys hotkeys help reference",
        icon: Keyboard,
        perform: () => {
          setPaletteOpen(false);
          setShortcutsOpen(true);
        },
      },
      {
        id: "toggle-theme",
        label:
          theme === "editorial"
            ? "Toggle theme (Switch to Dark Ink)"
            : "Toggle theme (Switch to Warm Paper)",
        hint: theme === "editorial" ? "Light" : "Dark",
        group: "Preferences",
        keywords: "theme dark light mode color",
        icon: SunMoon,
        perform: () => {
          toggleTheme();
        },
      },
      {
        id: "theme-studio",
        label: "Open Theme Studio",
        hint: "Shift + T",
        group: "Preferences",
        keywords: "theme studio accent presets contrast radius accessibility",
        icon: Palette,
        perform: () => {
          setPaletteOpen(false);
          setThemeStudioOpen(true);
        },
      },
      {
        id: "toggle-sound",
        label: soundEnabled ? "Mute UI sounds" : "Enable UI sounds",
        hint: soundEnabled ? "ON" : "OFF",
        group: "Preferences",
        keywords: "sound audio effects mute",
        icon: Volume2,
        perform: () => {
          toggleSound();
        },
      },
    ],
    [
      copiedEmail,
      playSound,
      router,
      setAssistantOpen,
      setPaletteOpen,
      setShortcutsOpen,
      setThemeStudioOpen,
      soundEnabled,
      theme,
      toggleSound,
      toggleTheme,
    ],
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-[12vh] backdrop-blur-xs"
      onClick={() => setPaletteOpen(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <Command
          label="Search commands"
          loop
          filter={(value, search) =>
            value.toLowerCase().includes(search.trim().toLowerCase()) ? 1 : 0
          }
        >
          <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3.5">
            <Search className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
            <Command.Input
              ref={inputRef}
              placeholder="Search pages, links, or actions..."
              aria-label="Search commands"
              className="w-full bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--text-secondary)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setPaletteOpen(false)}
              aria-label="Close command palette"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <Command.List className="max-h-[55vh] overflow-y-auto overscroll-contain p-2">
            <Command.Empty className="px-4 py-8 text-center text-sm text-[var(--text-secondary)]">
              No matching commands found.
            </Command.Empty>

            {items.map((item) => {
              const Icon = item.icon;
              return (
                <Command.Item
                  key={item.id}
                  value={`${item.label} ${item.keywords} ${item.group}`}
                  onSelect={() => item.perform()}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm text-[var(--text)] transition aria-selected:bg-[var(--accent-soft)] aria-selected:text-[var(--text)] data-[selected=true]:bg-[var(--accent-soft)]"
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 text-[var(--text-secondary)]" />
                    <span className="font-medium">{item.label}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                    {item.hint}
                  </span>
                </Command.Item>
              );
            })}
          </Command.List>
        </Command>

        <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--bg)] px-4 py-2 font-mono text-[11px] text-[var(--text-secondary)]">
          <span>↑↓ Navigate · Enter Select</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  );
}

export function CommandPalette() {
  const { paletteOpen } = usePortfolioUI();
  if (!paletteOpen) return null;
  return <CommandPaletteDialog />;
}
