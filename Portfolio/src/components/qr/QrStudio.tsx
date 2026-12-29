"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  Contact,
  Copy,
  Download,
  ExternalLink,
  Printer,
  QrCode,
  Share2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { portfolio } from "@/data/portfolio";
import { buildVCard } from "@/lib/resumeExport";
import { useOptionalPortfolioUI } from "@/components/providers/PortfolioProviders";

interface QrAsset {
  readonly id: string;
  readonly name: string;
  readonly category: "Website" | "Print & Card" | "Utility";
  readonly badge: string;
  readonly description: string;
  readonly bestFor: string;
  readonly targetLabel: string;
  readonly targetUrl: string;
  readonly svgPath: string;
  readonly pngPath: string;
  readonly dimensions: string;
  readonly ecLevel: string;
  readonly aspectClass: string;
}

const SITE_URL = `${portfolio.siteUrl.replace(/\/$/, "")}/`;
const RESUME_URL = `${portfolio.siteUrl.replace(/\/$/, "")}/resume/`;

const QR_ASSETS: readonly QrAsset[] = [
  {
    id: "editorial",
    name: "Warm Paper Editorial",
    category: "Website",
    badge: "Signature",
    description:
      "Organic liquid-pill matrix on warm cream paper with corner registration ticks and the p. monogram.",
    bestFor: "LinkedIn posts, slide decks, email signatures & portfolio showcases",
    targetLabel: "pritam-resume.pages.dev",
    targetUrl: SITE_URL,
    svgPath: "/qr/pritam-qr-editorial.svg",
    pngPath: "/qr/pritam-qr-editorial.png",
    dimensions: "1200 × 1200 px",
    ecLevel: "Level H (30%)",
    aspectClass: "aspect-square",
  },
  {
    id: "obsidian",
    name: "Obsidian Studio",
    category: "Website",
    badge: "Dark Mode",
    description:
      "Deep charcoal-slate frame with subtle coral rim glow and a high-contrast cream dot-matrix scan pad.",
    bestFor: "Developer profiles, dark themes, OLED phone screens & desktop wallpapers",
    targetLabel: "pritam-resume.pages.dev",
    targetUrl: SITE_URL,
    svgPath: "/qr/pritam-qr-obsidian.svg",
    pngPath: "/qr/pritam-qr-obsidian.png",
    dimensions: "1200 × 1200 px",
    ecLevel: "Level H (30%)",
    aspectClass: "aspect-square",
  },
  {
    id: "coral",
    name: "Vermilion Signature",
    category: "Website",
    badge: "Standout",
    description:
      "Bold terracotta gradient card with a luminous shield, leaf finder eyes, and faceted rounded modules.",
    bestFor: "WhatsApp status, posters, event badges & eye-catching social banners",
    targetLabel: "pritam-resume.pages.dev",
    targetUrl: SITE_URL,
    svgPath: "/qr/pritam-qr-coral.svg",
    pngPath: "/qr/pritam-qr-coral.png",
    dimensions: "1200 × 1200 px",
    ecLevel: "Level H (30%)",
    aspectClass: "aspect-square",
  },
  {
    id: "resume",
    name: "Online Résumé (CV.)",
    category: "Utility",
    badge: "Print & PDF",
    description:
      "Crisp pure-white square matrix with CV. center badge linking straight to the interactive A4 web résumé.",
    bestFor: "PDF résumé headers, printed CVs, job applications & grayscale laser prints",
    targetLabel: "pritam-resume.pages.dev/resume/",
    targetUrl: RESUME_URL,
    svgPath: "/qr/pritam-qr-resume.svg",
    pngPath: "/qr/pritam-qr-resume.png",
    dimensions: "1200 × 1200 px",
    ecLevel: "Level H (30%)",
    aspectClass: "aspect-square",
  },
  {
    id: "vcard",
    name: "Smart Contact (vCard)",
    category: "Utility",
    badge: "1-Scan Save",
    description:
      "Encodes vCard 3.0 contact details (name, role, email, website) directly so phones prompt Add to Contacts.",
    bestFor: "In-person meetings, networking events & visiting card backs",
    targetLabel: "vCard 3.0 (offline contact)",
    targetUrl: SITE_URL,
    svgPath: "/qr/pritam-qr-vcard.svg",
    pngPath: "/qr/pritam-qr-vcard.png",
    dimensions: "1200 × 1200 px",
    ecLevel: "Level Q (25%)",
    aspectClass: "aspect-square",
  },
  {
    id: "business-card",
    name: "Split Visiting Card",
    category: "Print & Card",
    badge: "3.5 × 2 in",
    description:
      "Print-ready horizontal card pairing obsidian contact typography with the verified editorial QR code.",
    bestFor: "Visiting card printing, LinkedIn cover banners & WhatsApp business profile",
    targetLabel: "pritam-resume.pages.dev",
    targetUrl: SITE_URL,
    svgPath: "/qr/pritam-business-card.svg",
    pngPath: "/qr/pritam-business-card.png",
    dimensions: "1800 × 1050 px",
    ecLevel: "Level H (30%)",
    aspectClass: "aspect-[12/7]",
  },
  {
    id: "poster",
    name: "Vertical Share Poster",
    category: "Print & Card",
    badge: "3 : 4 Poster",
    description:
      "Standalone poster card with circular portrait, role tagline, live-feature chips, and oversized scan pad.",
    bestFor: "Instagram/WhatsApp status, printed desk standees & hackathon booths",
    targetLabel: "pritam-resume.pages.dev",
    targetUrl: SITE_URL,
    svgPath: "/qr/pritam-qr-poster.svg",
    pngPath: "/qr/pritam-qr-poster.png",
    dimensions: "1200 × 1600 px",
    ecLevel: "Level H (30%)",
    aspectClass: "aspect-[3/4]",
  },
];

function legacyCopy(text: string): boolean {
  const previousFocus = document.activeElement as HTMLElement | null;
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    previousFocus?.focus?.({ preventScroll: true });
  }
}

export function QrStudio() {
  const ui = useOptionalPortfolioUI();
  const playSound = ui?.playSound;
  const [selectedId, setSelectedId] = useState<string>("editorial");
  const [copyMessage, setCopyMessage] = useState<string>("");
  const [copyOk, setCopyOk] = useState<boolean>(false);
  const [copyFailed, setCopyFailed] = useState<boolean>(false);
  const timerRef = useRef<number | undefined>(undefined);
  const lastAnnouncementRef = useRef<string>("");

  const active = QR_ASSETS.find((item) => item.id === selectedId) ?? QR_ASSETS[0]!;

  useEffect(() => {
    return () => {
      window.clearTimeout(timerRef.current);
    };
  }, []);

  const announce = (base: string, ok: boolean) => {
    window.clearTimeout(timerRef.current);
    const next = base === lastAnnouncementRef.current ? `${base}\u00A0` : base;
    lastAnnouncementRef.current = next;
    setCopyOk(ok);
    setCopyFailed(!ok);
    setCopyMessage(next);
    timerRef.current = window.setTimeout(() => {
      setCopyOk(false);
      setCopyFailed(false);
      setCopyMessage("");
    }, 2400);
  };

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      playSound?.("confirm");
      announce("Copied", true);
    } catch {
      if (legacyCopy(url)) {
        playSound?.("confirm");
        announce("Copied", true);
      } else {
        announce("Copy failed", false);
      }
    }
  };

  const handleShare = async () => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${portfolio.identity.fullName} — ${portfolio.identity.positioning}`,
          text: "Explore demos, online résumé, and request a website brief.",
          url: active.targetUrl,
        });
        playSound?.("confirm");
        announce("Shared", true);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    await handleCopyUrl(active.targetUrl);
  };

  const handleSaveVCard = () => {
    const content = buildVCard();
    const url = URL.createObjectURL(new Blob([content], { type: "text/vcard;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "Pritam-Chaurasiya.vcf";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    playSound?.("confirm");
  };

  return (
    <div className="space-y-10">
      {/* Quick Action Bar */}
      <div className="no-print flex flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopyUrl(active.targetUrl)}
            aria-label={`Copy link ${active.targetUrl}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
          >
            {copyOk ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{copyOk ? "Copied!" : copyFailed ? "Copy failed" : "Copy link"}</span>
          </button>
          <span role="status" className="font-mono text-xs text-[var(--text-secondary)]">
            {copyMessage}
          </span>
        </span>

        <button
          type="button"
          onClick={() => void handleShare()}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
        >
          <Share2 className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
          <span>Share</span>
        </button>

        <button
          type="button"
          onClick={handleSaveVCard}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
        >
          <Contact className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
          <span>Save contact (.vcf)</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playSound?.("tick");
            window.print();
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
        >
          <Printer className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
          <span>Print card</span>
        </button>
      </div>

      {/* Featured Interactive Stage */}
      <section
        aria-label="Selected QR code preview"
        className="editorial-card grid gap-8 p-5 sm:p-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center"
      >
        <div className="flex items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 sm:p-6">
          <div className="w-full max-w-[440px]">
            <img
              src={active.pngPath}
              alt={`${active.name} QR code for ${active.targetLabel}`}
              className={`h-auto w-full rounded-2xl border border-[var(--border)] bg-white shadow-[var(--shadow-md)] object-contain ${active.aspectClass}`}
            />
          </div>
        </div>

        <div className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono text-xs font-semibold text-[var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{active.badge}</span>
            </span>
            <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 font-mono text-xs text-[var(--text-secondary)]">
              {active.category}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 font-mono text-xs text-[var(--text-secondary)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Verified</span>
            </span>
          </div>

          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
              {active.name}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {active.description}
            </p>
          </div>

          <dl className="grid gap-3 border-y border-[var(--border)] py-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                Encodes
              </dt>
              <dd className="mt-1 break-all font-mono text-xs font-medium text-[var(--text)]">
                {active.targetLabel}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                Error Correction
              </dt>
              <dd className="mt-1 font-mono text-xs font-medium text-[var(--text)]">
                {active.ecLevel}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                Resolution
              </dt>
              <dd className="mt-1 font-mono text-xs font-medium text-[var(--text)]">
                {active.dimensions} + Vector SVG
              </dd>
            </div>
            <div>
              <dt className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                Best For
              </dt>
              <dd className="mt-1 text-xs leading-relaxed text-[var(--text)]">{active.bestFor}</dd>
            </div>
          </dl>

          <div className="no-print flex flex-wrap gap-2.5">
            <a
              href={active.pngPath}
              download={`${active.id === "business-card" ? "pritam-business-card" : `pritam-qr-${active.id}`}.png`}
              onClick={() => playSound?.("confirm")}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download PNG</span>
            </a>
            <a
              href={active.svgPath}
              download={`${active.id === "business-card" ? "pritam-business-card" : `pritam-qr-${active.id}`}.svg`}
              onClick={() => playSound?.("confirm")}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
            >
              <QrCode className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
              <span>Download SVG</span>
            </a>
            <a
              href={active.svgPath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 font-mono text-xs text-[var(--text)] transition hover:border-[var(--accent)]"
            >
              <span>Full view</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Complete 7-Asset Selector Gallery */}
      <section aria-labelledby="qr-gallery-heading" className="no-print space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="section-eyebrow">All Formats</p>
            <h2
              id="qr-gallery-heading"
              className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text)]"
            >
              Choose a design
            </h2>
          </div>
          <p className="font-mono text-xs text-[var(--text-secondary)]">
            7 static verified assets · Zero server dependency
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QR_ASSETS.map((item) => {
            const isSelected = item.id === active.id;
            return (
              <article
                key={item.id}
                className={`editorial-card flex flex-col gap-4 p-4 transition ${
                  isSelected
                    ? "border-[var(--accent)] ring-1 ring-[var(--accent)]"
                    : "hover:border-[var(--text)]/25"
                }`}
              >
                <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-3">
                  <img
                    src={item.pngPath}
                    alt={`${item.name} preview`}
                    loading="lazy"
                    className="h-full w-full object-contain"
                  />
                </div>

                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-[var(--text)]">{item.name}</h3>
                    <span className="shrink-0 rounded-full bg-[var(--bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                      {item.badge}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.targetLabel}
                  </p>
                </div>

                <footer className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3">
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedId(item.id);
                      playSound?.("tick");
                    }}
                    className={`min-h-10 flex-1 rounded-full px-3.5 py-2 text-xs font-medium transition ${
                      isSelected
                        ? "bg-[var(--accent)] text-white"
                        : "border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:border-[var(--accent)]"
                    }`}
                  >
                    {isSelected ? "Previewing" : "Preview"}
                  </button>
                  <a
                    href={item.pngPath}
                    download={`${item.id === "business-card" ? "pritam-business-card" : `pritam-qr-${item.id}`}.png`}
                    className="inline-flex min-h-10 items-center justify-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--text)] transition hover:border-[var(--accent)]"
                    aria-label={`Download ${item.name} PNG`}
                  >
                    PNG
                  </a>
                  <a
                    href={item.svgPath}
                    download={`${item.id === "business-card" ? "pritam-business-card" : `pritam-qr-${item.id}`}.svg`}
                    className="inline-flex min-h-10 items-center justify-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--text)] transition hover:border-[var(--accent)]"
                    aria-label={`Download ${item.name} SVG`}
                  >
                    SVG
                  </a>
                </footer>
              </article>
            );
          })}
        </div>
      </section>

      {/* Print & Scan Reliability Guide */}
      <section className="no-print editorial-card grid gap-6 p-6 sm:grid-cols-3 sm:p-8">
        <div>
          <p className="section-eyebrow">01 · Print Ready</p>
          <h3 className="mt-1.5 text-base font-semibold text-[var(--text)]">Use SVG for printing</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Vector SVG scales infinitely for banners, standees, and PDF résumés with razor-sharp
            edges. Keep printed codes at least 2.5 × 2.5 cm.
          </p>
        </div>
        <div>
          <p className="section-eyebrow">02 · Built-in Margin</p>
          <h3 className="mt-1.5 text-base font-semibold text-[var(--text)]">Safe quiet zone</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Every design preserves a bright scan pad, deep luminance contrast, and high error
            correction (Q/H) so cameras lock cleanly even in dim rooms or grayscale prints.
          </p>
        </div>
        <div>
          <p className="section-eyebrow">03 · Always Online</p>
          <h3 className="mt-1.5 text-base font-semibold text-[var(--text)]">Zero backend dependency</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            All QR files are served statically from Cloudflare Pages CDN, so links and contact
            downloads work immediately even if the optional API server sleeps.
          </p>
        </div>
      </section>
    </div>
  );
}
