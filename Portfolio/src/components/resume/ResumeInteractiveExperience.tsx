"use client";

import Link from "@/components/IntentLink";
import { useEffect, useMemo, useRef, useState } from "react";
import * as m from "motion/react-m";
import { ArrowUpRight, Eye, FileText, Sparkles, X } from "lucide-react";
import { getFeaturedProject, portfolio } from "@/data/portfolio";
import { useOptionalPortfolioUI } from "@/components/providers/PortfolioProviders";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { Reveal } from "@/components/motion/Reveal";
import { buildPlainTextResume, INDEPENDENT_STUDY } from "@/lib/resumeExport";
import { getJsonResumeUrl, useApiBaseUrl } from "@/lib/api";

type ResumeViewMode = "interactive" | "a4-preview";

const SECTIONS = [
  { id: "resume-summary", label: "Summary", number: "01" },
  { id: "resume-education", label: "Education", number: "02" },
  { id: "resume-skills", label: "Skills", number: "03" },
  { id: "resume-projects", label: "Projects", number: "04" },
  { id: "resume-experience", label: "Experience", number: "05" },
  { id: "resume-extras", label: "Notes", number: "06" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

function normalizeSkillToken(token: string): string {
  return token.trim().toLowerCase();
}

const SKILL_TRACKS = [
  { label: "Languages", items: portfolio.resume.skills.languages },
  { label: "Frontend", items: portfolio.resume.skills.frontend },
  { label: "Backend & Data", items: portfolio.resume.skills.backendAndData },
  {
    label: "Tooling & Deepening",
    items: [
      ...portfolio.resume.skills.toolingAndDevops,
      ...portfolio.resume.skills.currentlyDeepening,
    ],
  },
] as const;

export function ResumeInteractiveExperience() {
  const featured = getFeaturedProject();
  const apiBase = useApiBaseUrl();
  const showLiveQr = Boolean(apiBase) && !apiBase.includes("api.invalid");
  const [viewMode, setViewMode] = useState<ResumeViewMode>("interactive");
  const [activeSection, setActiveSection] = useState<SectionId>("resume-summary");
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const { scrollTo } = useSmoothScroll();
  const sectionNav = useRef<HTMLElement>(null);
  const ui = useOptionalPortfolioUI();
  const playSound = ui?.playSound;
  const reduceMotion = ui?.preferences?.reduceMotion ?? false;

  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const matched = SECTIONS.find((s) => s.id === entry.target.id);
            if (matched) {
              setActiveSection(matched.id);
            }
          }
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: 0.05 },
    );

    for (const sec of SECTIONS) {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  // Phones show the section tabs as one swipeable row; keep the current tab in view.
  useEffect(() => {
    const nav = sectionNav.current;
    const current = nav?.querySelector("[aria-current]");
    if (!nav || !current) return;
    const offset = current.getBoundingClientRect().left - nav.getBoundingClientRect().left;
    nav.scrollTo?.({ left: nav.scrollLeft + offset - 12 });
  }, [activeSection]);

  const handleJump = (sectionId: SectionId) => {
    setActiveSection(sectionId);
    playSound?.("tick");
    scrollTo(`#${sectionId}`, { offset: -128 });
  };

  const toggleSkillFilter = (skill: string) => {
    playSound?.("tick");
    setSelectedSkill((prev) =>
      prev && normalizeSkillToken(prev) === normalizeSkillToken(skill) ? null : skill,
    );
  };

  // Allow clearing the active skill spotlight with Escape.
  useEffect(() => {
    if (!selectedSkill) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedSkill(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedSkill]);

  const matchesSelectedSkill = (candidate: string): boolean => {
    if (!selectedSkill) return true;
    const target = normalizeSkillToken(selectedSkill);
    const current = normalizeSkillToken(candidate);
    return current.includes(target) || target.includes(current);
  };

  const atsPreview = useMemo(() => buildPlainTextResume(), []);

  const matchedCount = useMemo(() => {
    if (!selectedSkill) return 0;
    const target = normalizeSkillToken(selectedSkill);
    const isMatch = (candidate: string) => {
      const current = normalizeSkillToken(candidate);
      return current.includes(target) || target.includes(current);
    };
    const skillHits = SKILL_TRACKS.flatMap((t) => t.items).filter(isMatch).length;
    const techHits = featured.technologies.filter(isMatch).length;
    return skillHits + techHits;
  }, [featured.technologies, selectedSkill]);

  const isA4Preview = viewMode === "a4-preview";

  return (
    <div className="space-y-6">
      {/* Sticky interactive section navigator & web/A4 view switcher */}
      <div className="no-print sticky top-[4.4rem] z-20 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/92 p-2.5 shadow-sm backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav
            ref={sectionNav}
            aria-label="Jump to résumé section"
            className="no-scrollbar flex w-full min-w-0 items-center gap-1 overflow-x-auto sm:w-auto sm:flex-wrap"
          >
            {SECTIONS.map((sec) => {
              const active = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleJump(sec.id)}
                  aria-current={active ? "location" : undefined}
                  className={`relative min-h-10 shrink-0 rounded-full px-3 py-1.5 font-mono text-xs transition sm:min-h-0 ${
                    active
                      ? "font-medium text-[var(--text)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                  }`}
                >
                  {active && (
                    <m.span
                      layoutId="resume-spy-pill"
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 32 }
                      }
                      className="absolute inset-0 rounded-full bg-[var(--accent-soft)]"
                    />
                  )}
                  <span className="relative z-10">
                    {sec.number} {sec.label}
                  </span>
                </button>
              );
            })}
          </nav>

          <div
            role="group"
            aria-label="Résumé display mode"
            className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] p-0.5"
          >
            {(
              [
                { id: "interactive", label: "Interactive Web", Icon: Sparkles },
                { id: "a4-preview", label: "A4 Paper Preview", Icon: Eye },
              ] as const
            ).map(({ id, label, Icon }) => {
              const selected = viewMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setViewMode(id);
                    playSound?.("tick");
                  }}
                  aria-pressed={selected}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-medium transition ${
                    selected
                      ? "bg-[var(--accent)] text-white"
                      : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                  }`}
                >
                  <Icon className="h-3 w-3" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive skill filter status strip */}
      {selectedSkill && (
        <div
          role="status"
          aria-live="polite"
          className="no-print mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-2.5 text-xs"
        >
          <span className="font-mono text-[var(--text)]">
            Highlighting skill: <strong>{selectedSkill}</strong> ({matchedCount} {matchedCount === 1 ? "match" : "matches"} across Skills &amp; Project Stack)
          </span>
          <button
            type="button"
            onClick={() => setSelectedSkill(null)}
            className="inline-flex min-h-8 items-center gap-1 rounded-full bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--text)] transition hover:text-[var(--accent)]"
          >
            <X className="h-3 w-3" aria-hidden="true" />
            <span>Clear filter</span>
          </button>
        </div>
      )}

      {isA4Preview && (
        <div className="no-print mx-auto flex max-w-[794px] items-center justify-between px-1 font-mono text-[11px] text-[var(--text-secondary)]">
          <span>A4 Print Sheet Preview · 210 × 297 mm</span>
          <span>Use Print / Save as PDF for exact margins</span>
        </div>
      )}

      {/* Printable A4 Sheet / Interactive Document */}
      <m.article
        layout={!reduceMotion}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        style={
          isA4Preview
            ? ({
                "--bg": "#FAF9F6",
                "--surface": "#FFFFFF",
                "--text": "#141311",
                "--text-secondary": "#5C5750",
                "--border": "rgba(0, 0, 0, 0.12)",
              } as React.CSSProperties)
            : undefined
        }
        className={`editorial-card print-reset mx-auto transition-colors ${
          isA4Preview
            ? "max-w-[794px] space-y-5 bg-white p-7 text-[#141311] shadow-md sm:p-10"
            : "max-w-4xl space-y-7 p-6 sm:p-10"
        }`}
      >
        {/* 1 & 2. Name, Positioning & Contact Information */}
        <header className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {portfolio.identity.fullName}
            </h1>
            <p className="mt-1 font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
              {portfolio.identity.positioning}
            </p>
          </div>

          <div className="space-y-1 text-left font-mono text-xs text-[var(--text-secondary)] sm:text-right">
            <p>
              <a
                href={`mailto:${portfolio.contact.email}`}
                className="text-[var(--text)] hover:text-[var(--accent)]"
              >
                {portfolio.contact.email}
              </a>
            </p>
            <p>
              <a
                href={portfolio.contact.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--accent)]"
              >
                {portfolio.contact.githubHandle}
              </a>
            </p>
            <p>
              <a
                href={portfolio.contact.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--accent)]"
              >
                {portfolio.contact.linkedinLabel}
              </a>
            </p>
            {portfolio.identity.location.confirmed && <p>{portfolio.identity.location.value}</p>}
          </div>
        </header>

        {/* 3. Professional Summary */}
        <Reveal>
          <section id="resume-summary" className="scroll-mt-36">
            <h2 className="section-eyebrow mb-2">01 · Professional Summary</h2>
            <p className="text-sm leading-relaxed text-[var(--text)]">
              {portfolio.resume.professionalSummary}
            </p>
          </section>
        </Reveal>

        {/* 4. Education */}
        <Reveal delay={0.04}>
          <section id="resume-education" className="scroll-mt-36">
            <h2 className="section-eyebrow mb-3">02 · Education</h2>
            {!portfolio.education.confirmed ? <p className="text-sm">{INDEPENDENT_STUDY}</p> : portfolio.education.entries.map((entry) => (
              <div
                key={entry.program}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 transition hover:border-[var(--accent)]/40"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[var(--text)]">{entry.program}</h3>
                  <span className="font-mono text-xs text-[var(--text-secondary)]">
                    {entry.period}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {entry.institution} — {entry.status}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {entry.notes}
                </p>
              </div>
            ))}
          </section>
        </Reveal>

        {/* 5. Technical Skills (Interactive spotlight in web mode, crisp static grid in print) */}
        <Reveal delay={0.06}>
          <section id="resume-skills" className="scroll-mt-36">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="section-eyebrow">03 · Technical Skills</h2>
              <span className="no-print font-mono text-[11px] text-[var(--text-secondary)]">
                Tap any skill to spotlight across projects
              </span>
            </div>
            <dl className="grid gap-3 text-xs sm:grid-cols-2">
              {SKILL_TRACKS.map((track) => (
                <div
                  key={track.label}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 transition hover:border-[var(--accent)]/40"
                >
                  <dt className="font-mono font-semibold uppercase tracking-wider text-[var(--text)]">
                    {track.label}
                  </dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {track.items.map((skill) => {
                      const isSelected =
                        selectedSkill !== null &&
                        normalizeSkillToken(selectedSkill) === normalizeSkillToken(skill);
                      const isDimmed = selectedSkill !== null && !matchesSelectedSkill(skill);

                      return (
                        <button
                          key={skill}
                          type="button"
                          onClick={() => toggleSkillFilter(skill)}
                          aria-pressed={isSelected}
                          className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] transition print:border-[var(--border)] print:bg-transparent print:px-1.5 print:text-[var(--text)] print:opacity-100 ${
                            isSelected
                              ? "border-[var(--accent)] bg-[var(--accent)] font-medium text-white"
                              : isDimmed
                                ? "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] opacity-55 hover:opacity-100"
                                : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text)]"
                          }`}
                        >
                          {skill}
                        </button>
                      );
                    })}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </Reveal>

        {/* 6. Projects */}
        <Reveal delay={0.08}>
          <section id="resume-projects" className="scroll-mt-36">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="section-eyebrow">04 · Projects</h2>
              <Link
                href="/work/"
                className="no-print inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent)] hover:underline"
              >
                <span>Open interactive Work case study</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 transition hover:border-[var(--accent)]/40">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-[var(--text)]">{featured.title}</h3>
                <span className="font-mono text-xs text-[var(--accent)]">
                  {featured.statusLabel}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {featured.longDescription}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[11px] font-medium text-[var(--text)]">
                  Stack:
                </span>
                {featured.technologies.map((tech) => {
                  const matched = matchesSelectedSkill(tech);
                  return (
                    <span
                      key={tech}
                      className={`rounded-full border px-2 py-0.5 font-mono text-[10.5px] transition print:border-[var(--border)] print:opacity-100 ${
                        selectedSkill && matched
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                          : selectedSkill
                            ? "border-[var(--border)] opacity-50"
                            : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {tech}
                    </span>
                  );
                })}
              </div>

              <ul className="mt-3 space-y-1 text-xs text-[var(--text-secondary)]">
                {featured.highlights.implemented.map((item) => (
                  <li key={item}>• Implemented: {item}</li>
                ))}
              </ul>
              <p className="mt-2.5 break-all font-mono text-[11px] text-[var(--text-secondary)]">
                Demo: {featured.liveUrl} · Source: {featured.githubUrl}
              </p>
            </div>
          </section>
        </Reveal>

        {/* 7. Experience (Verified Project & Learning Activities) */}
        <Reveal delay={0.1}>
          <section id="resume-experience" className="scroll-mt-36">
            <h2 className="section-eyebrow mb-2">
              05 · Project Experience &amp; Learning Activities
            </h2>
            <p className="mb-3 text-xs text-[var(--text-secondary)]">
              {portfolio.experience.summaryNote}
            </p>
            <div className="space-y-3">
              {portfolio.experience.items.map((item) => (
                <div
                  key={item.role}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 transition hover:border-[var(--accent)]/40"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[var(--text)]">{item.role}</h3>
                    <span className="font-mono text-xs text-[var(--text-secondary)]">
                      {item.period}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-[var(--accent)]">
                    {item.context}
                  </p>
                  <ul className="mt-2 space-y-1 text-xs text-[var(--text-secondary)]">
                    {item.points.map((pt) => (
                      <li key={pt}>• {pt}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* 8, 9, 10. Certifications, Achievements & Interests */}
        <Reveal delay={0.12}>
          <div id="resume-extras" className="scroll-mt-36 space-y-6">
            <section>
              <h2 className="section-eyebrow mb-2">06 · Interests &amp; Ongoing Learning</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {portfolio.identity.interests.join(" · ")} — currently deepening{" "}
                {portfolio.resume.skills.currentlyDeepening.join(", ")}.
              </p>
            </section>

            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
              <div className="inline-flex shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-white p-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/qr/pritam-qr-resume.svg"
                  alt={`QR code linking to ${portfolio.identity.fullName} online résumé`}
                  width={96}
                  height={96}
                  loading="lazy"
                  className="h-24 w-24"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                  Scan &amp; Verify QR
                </p>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  Scan to open this live online résumé on any phone, or download dark, coral, vCard, business-card, and poster versions from the QR Studio.
                </p>
                <div className="no-print flex flex-wrap gap-2 pt-1">
                  <Link
                    href="/qr/"
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-3 py-1 font-mono text-[11px] font-medium text-white transition hover:bg-[var(--accent-hover)]"
                  >
                    <span>QR &amp; Share Studio</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                  {showLiveQr && (
                    <>
                      <a
                        href={getJsonResumeUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono text-[11px] text-[var(--text)] transition hover:border-[var(--accent)]"
                      >
                        <span>JSON Resume</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                      <a
                        href={`${apiBase}/api/v1/resume/txt/`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono text-[11px] text-[var(--text)] transition hover:border-[var(--accent)]"
                      >
                        <span>ATS .txt</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>

            <details className="no-print rounded-xl border border-[var(--border)] bg-[var(--bg)]">
              <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2 px-4 py-2 font-mono text-xs font-medium text-[var(--text)] select-none hover:bg-[var(--surface-muted)]">
                <span>Plain-Text ATS CV Preview</span>
                <span className="text-[var(--accent)]" aria-hidden="true">View</span>
              </summary>
              <pre className="max-h-72 overflow-auto border-t border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-words text-[var(--text-secondary)]">
                {atsPreview}
              </pre>
            </details>

            <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5 text-xs">
              <span className="flex items-center gap-1.5 font-mono text-[var(--text-secondary)]">
                <FileText className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>Want the full background story? Read Pritam&apos;s personal letter.</span>
              </span>
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/letter/"
                  className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 font-mono text-[11px] text-[var(--text)] transition hover:border-[var(--accent)]"
                >
                  Open /letter/
                </Link>
                <Link
                  href="/contact/"
                  className="rounded-full bg-[var(--accent)] px-3 py-1 font-mono text-[11px] font-medium text-white transition hover:bg-[var(--accent-hover)]"
                >
                  Contact Pritam
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </m.article>
    </div>
  );
}
