"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, CheckCircle2, Clock, Compass, X } from "lucide-react";
import type { Project } from "@/types/portfolio";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";

interface ProjectDrawerProps {
  project: Project | null;
  onClose: () => void;
}

type DrawerTab = "overview" | "architecture" | "status";

const FOCUSABLE_SELECTOR =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

const TABS: readonly { id: DrawerTab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "architecture", label: "Architecture" },
  { id: "status", label: "Status & Roadmap" },
];

function ProjectDrawerContent({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] = useState<DrawerTab>("overview");
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);
  const { pauseScroll, resumeScroll } = useSmoothScroll();

  useEffect(() => {
    pauseScroll();

    previousActiveElementRef.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "Tab") {
        const container = drawerRef.current;
        if (!container) return;
        const focusable = Array.from(
          container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;

        if (event.shiftKey) {
          if (document.activeElement === first) {
            event.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      resumeScroll();
      window.removeEventListener("keydown", onKeyDown);
      previousActiveElementRef.current?.focus();
      previousActiveElementRef.current = null;
    };
  }, [onClose, pauseScroll, resumeScroll]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-drawer-title"
      className="no-print fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        ref={drawerRef}
        className="flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-5">
          <div>
            <p className="section-eyebrow">
              {project.category} · {project.statusLabel}
            </p>
            <h2 id="project-drawer-title" className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">
              {project.title}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{project.tagline}</p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div
          className="mt-5 flex flex-wrap gap-1.5 border-b border-[var(--border)] pb-4"
          role="tablist"
          aria-label={`${project.title} sections`}
        >
          {TABS.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition ${
                  selected
                    ? "bg-[var(--dark-surface)] text-[var(--dark-text)]"
                    : "border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:text-[var(--text)]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex-1 space-y-6">
          {activeTab === "overview" && (
            <>
              {project.image && (
                <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)]">
                  <Image
                    src={project.image}
                    alt={project.imageAlt ?? `${project.title} preview`}
                    width={1200}
                    height={720}
                    className="h-auto w-full object-cover"
                  />
                </div>
              )}

              <div>
                <h3 className="section-eyebrow mb-2">Overview</h3>
                <p className="text-sm leading-relaxed text-[var(--text)] sm:text-base">
                  {project.longDescription}
                </p>
              </div>

              <div>
                <h3 className="section-eyebrow mb-2.5">Repository-Documented Stack</h3>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 font-mono text-xs text-[var(--text)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === "architecture" && (
            <div className="space-y-4">
              <h3 className="section-eyebrow">Architecture Notes</h3>
              <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
                {project.architectureNotes.map((note) => (
                  <li
                    key={note}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 leading-relaxed"
                  >
                    {note}
                  </li>
                ))}
              </ul>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                <p className="section-eyebrow mb-2">Core Stack Scope</p>
                <p className="font-mono text-xs text-[var(--text)]">
                  {project.technologies.join(" · ")}
                </p>
              </div>
            </div>
          )}

          {activeTab === "status" && (
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  <span>Implemented</span>
                </div>
                <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {project.highlights.implemented.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
                  <Clock className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  <span>In Progress</span>
                </div>
                <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {project.highlights.inProgress.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
                  <Compass className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
                  <span>Planned</span>
                </div>
                <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {project.highlights.planned.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
          <div className="flex flex-wrap gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
              >
                <span>Open Live Demo</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--text)]"
              >
                <span>View GitHub Source</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center rounded-full border border-[var(--border)] px-4 py-2.5 font-mono text-xs text-[var(--text-secondary)] transition hover:border-[var(--text)] hover:text-[var(--text)]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  if (!project) return null;
  return <ProjectDrawerContent key={project.id} project={project} onClose={onClose} />;
}
