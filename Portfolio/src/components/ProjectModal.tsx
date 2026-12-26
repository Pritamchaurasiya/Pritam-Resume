"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { MotionFeatures } from "./motion/MotionFeatures";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { ArrowUpRight, CheckCircle2, Clock, Compass, X } from "lucide-react";
import type { Project } from "@/types/portfolio";
import { useDialogFocus } from "./useDialogFocus";
import { useMotionPreference } from "./motion/useMotionPreference";

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

type ModalTab = "overview" | "architecture" | "status";

const TABS: readonly { id: ModalTab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "architecture", label: "Architecture" },
  { id: "status", label: "Status & Roadmap" },
];

function ProjectModalBody({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] = useState<ModalTab>("overview");
  const dialogRef = useDialogFocus(onClose);
  const bodyRef = useRef<HTMLDivElement>(null);
  const reduced = useMotionPreference();
  function activate(id: ModalTab) {
    setActiveTab(id);
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }

  const isExternalDemo = Boolean(
    project.liveUrl && /^https?:\/\//i.test(project.liveUrl),
  );

  return (
    <m.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.2 }}
      className="case-layer no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6 backdrop-blur-xs"
      onClick={onClose}
    >
      <m.div
        ref={dialogRef}
        initial={reduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: reduced ? 0 : 0.22 }}
        onClick={(e) => e.stopPropagation()}
        className="case-dialog flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] p-6">
          <div>
            <p className="section-eyebrow">
              {project.category} · {project.statusLabel}
            </p>
            <h2
              id="project-modal-title"
              className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text)]"
            >
              {project.title}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {project.tagline}
            </p>
          </div>
          <button
            data-dialog-close=""
            type="button"
            onClick={onClose}
            aria-label="Close project modal"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div
          className="flex flex-wrap gap-1.5 border-b border-[var(--border)] px-6 py-3"
          role="tablist"
          aria-label={`${project.title} details tabs`}
        >
          {TABS.map((tab, index) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                id={"case-" + tab.id}
                tabIndex={active ? 0 : -1}
                aria-controls="case-content"
                onClick={() => activate(tab.id)}
                onKeyDown={(event) => {
                  const n = TABS.length;
                  const next = (
                    {
                      ArrowRight: (index + 1) % n,
                      ArrowLeft: (index + n - 1) % n,
                      Home: 0,
                      End: n - 1,
                    } as Record<string, number>
                  )[event.key];
                  if (next === undefined) return;
                  event.preventDefault();
                  const id = TABS[next]!.id;
                  activate(id);
                  document.getElementById("case-" + id)?.focus();
                }}
                className={`relative rounded-full px-3.5 py-1.5 font-mono text-xs transition ${
                  active
                    ? "text-white"
                    : "border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:text-[var(--text)]"
                }`}
              >
                {active && (
                  <m.span
                    layoutId={reduced ? undefined : "project-modal-tab-pill"}
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[var(--accent)]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div
          ref={bodyRef}
          tabIndex={0}
          id="case-content"
          role="tabpanel"
          aria-labelledby={"case-" + activeTab}
          className="flex-1 space-y-6 overflow-y-auto overscroll-contain p-6"
        >
          {activeTab === "overview" && (
            <m.div
              key="overview"
              initial={reduced ? false : { opacity: 0.6, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.16 }}
              className="space-y-6"
            >
              {project.image && (
                <div className="aspect-[16/10] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]">
                  <Image
                    src={project.image}
                    alt={project.imageAlt ?? `${project.title} preview`}
                    width={1200}
                    height={750}
                    className="h-full w-full object-cover"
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
                <h3 className="section-eyebrow mb-2.5">Technologies</h3>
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
            </m.div>
          )}

          {activeTab === "architecture" && (
            <m.div
              key="architecture"
              initial={reduced ? false : { opacity: 0.6, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.16 }}
              className="space-y-4"
            >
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
            </m.div>
          )}

          {activeTab === "status" && (
            <m.div
              key="status"
              initial={reduced ? false : { opacity: 0.6, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.16 }}
              className="grid gap-4 sm:grid-cols-3"
            >
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-[var(--accent)]"
                    aria-hidden="true"
                  />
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
                  <Clock
                    className="h-3.5 w-3.5 text-[var(--accent)]"
                    aria-hidden="true"
                  />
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
                  <Compass
                    className="h-3.5 w-3.5 text-[var(--text-secondary)]"
                    aria-hidden="true"
                  />
                  <span>Planned</span>
                </div>
                <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {project.highlights.planned.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            </m.div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--bg)] px-6 py-4">
          <div className="flex flex-wrap gap-2.5">
            {project.liveUrl &&
              (isExternalDemo ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
                >
                  <span>Live Preview</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <Link
                  href={project.liveUrl}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
                >
                  <span>Open project</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ))}

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2 text-sm font-medium text-[var(--text)] transition hover:border-[var(--text)]"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[var(--border)] px-4 py-2 font-mono text-xs text-[var(--text-secondary)] transition hover:border-[var(--text)] hover:text-[var(--text)]"
          >
            Close
          </button>
        </div>
      </m.div>
    </m.div>
  );
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  return (
    <MotionFeatures>
      <AnimatePresence>
        {project && (
          <ProjectModalBody
            key={project.id}
            project={project}
            onClose={onClose}
          />
        )}
      </AnimatePresence>
    </MotionFeatures>
  );
}
