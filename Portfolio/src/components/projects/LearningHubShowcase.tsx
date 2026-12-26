"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { ArrowRight, ArrowUpRight, CheckCircle2, Clock, Compass, Plus } from "lucide-react";
import type { Project } from "@/types/portfolio";
import { ProjectDrawer } from "@/components/projects/ProjectDrawer";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";

interface LearningHubShowcaseProps {
  project: Project;
}

const MODULE_TABS = [
  {
    id: "courses",
    label: "Courses & Paths",
    modulePath: "django_backend/apps/courses",
    summary:
      "Structured curriculum hierarchy (Category -> Course -> Module -> Lesson) with enrollment and progress tracking.",
    status: "Verified in repository",
  },
  {
    id: "ebooks",
    label: "Interactive Ebooks",
    modulePath: "django_backend/apps/ebooks",
    summary:
      "Chapter-based reading with KaTeX math rendering, persistent color highlights, bookmarks, and SM-2 flashcard hooks.",
    status: "Verified in repository",
  },
  {
    id: "tests",
    label: "Test Engine",
    modulePath: "django_backend/apps/tests_engine",
    summary:
      "Practice and mock assessments with autosave endpoints, topic diagnostics, and attempt history models.",
    status: "Verified in repository",
  },
  {
    id: "tutor",
    label: "AI Tutor",
    modulePath: "django_backend/apps/ai_tutor",
    summary:
      "Context-aware study chat sessions and selection explanations designed to connect reading with practice.",
    status: "Refining integration",
  },
] as const;

export function LearningHubShowcase({ project }: LearningHubShowcaseProps) {
  const [activeTab, setActiveTab] = useState<(typeof MODULE_TABS)[number]["id"]>("courses");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { playSound } = usePortfolioUI();

  const currentTab = MODULE_TABS.find((t) => t.id === activeTab) ?? MODULE_TABS[0];

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="section-eyebrow">Featured Project Showcase</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            {project.title}
          </h2>
        </div>
        <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1 font-mono text-xs text-[var(--text-secondary)]">
          {project.statusLabel}
        </span>
      </div>

      <div className="editorial-card overflow-hidden">
        <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
          <div className="flex flex-col justify-between gap-5 border-b border-[var(--border)] bg-[var(--bg)] p-4 sm:p-6 lg:border-r lg:border-b-0">
            <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
              {project.image && (
                <Image
                  src={project.image}
                  alt={project.imageAlt ?? "LearningHub preview"}
                  width={1200}
                  height={720}
                  className="h-auto w-full object-cover"
                />
              )}
            </div>

            {/* Interactive Module Explorer */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                <span className="section-eyebrow">Repository Module Explorer</span>
                <span className="font-mono text-[11px] text-[var(--accent)]">
                  {currentTab.status}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="LearningHub modules">
                {MODULE_TABS.map((tab) => {
                  const selected = tab.id === activeTab;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => {
                        playSound("tick");
                        setActiveTab(tab.id);
                      }}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition ${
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

              <AnimatePresence initial={false} mode="wait">
                <m.div
                  key={currentTab.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="mt-3 space-y-1.5"
                >
                  <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                    {currentTab.modulePath}
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--text)] sm:text-sm">
                    {currentTab.summary}
                  </p>
                </m.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8">
            <div className="space-y-5">
              <p className="text-base leading-relaxed text-[var(--text)]">
                {project.description}
              </p>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {project.longDescription}
              </p>

              <div>
                <p className="section-eyebrow mb-2.5">Repository-Documented Stack</p>
                <div className="flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[11px] text-[var(--text)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-xs">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                  <p className="text-[var(--text)]">
                    <strong>Implemented:</strong> Modular Django REST apps, Flutter &amp; React workspaces, Docker/CI config, live web demo.
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                  <p className="text-[var(--text-secondary)]">
                    <strong>In progress:</strong> End-to-end integration &amp; AI tutoring workflow refinement.
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <Compass className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
                  <p className="text-[var(--text-secondary)]">
                    <strong>Planned:</strong> Full API test coverage &amp; accessibility polish.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-[var(--border)] pt-5">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4.5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
                >
                  <span>Live Demo</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4.5 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--text)]"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
              <button
                type="button"
                aria-label="Inspect featured LearningHub build"
                onClick={() => {
                  playSound("open");
                  setDrawerOpen(true);
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Inspect build</span>
              </button>
              <Link
                href="/work/"
                className="inline-flex items-center gap-1 px-2 py-2 text-sm font-medium text-[var(--text-secondary)] transition hover:text-[var(--accent)]"
              >
                <span>Case study</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <ProjectDrawer project={drawerOpen ? project : null} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
