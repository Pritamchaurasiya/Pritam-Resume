"use client";

import { useState } from "react";
import * as m from "motion/react-m";
import { useMotionPreference } from "@/components/motion/useMotionPreference";

type PhaseFilter = "all" | "discover" | "design" | "build" | "ship";

interface WorkflowStage {
  step: number;
  title: string;
  summary: string;
  phase: Exclude<PhaseFilter, "all">;
}

const WORKFLOW_STAGES: WorkflowStage[] = [
  { step: 1, title: "Idea", summary: "Identify the core problem & product opportunity.", phase: "discover" },
  { step: 2, title: "Research", summary: "Validate assumptions, constraints, and existing tools.", phase: "discover" },
  { step: 3, title: "Define the User", summary: "Understand target readers, recruiters, and collaborators.", phase: "discover" },
  { step: 4, title: "PRD", summary: "Write clear product requirements and honest scope boundaries.", phase: "discover" },
  { step: 5, title: "Choose Tech Stack", summary: "Select stable, maintainable frameworks and dependencies.", phase: "design" },
  { step: 6, title: "Architecture", summary: "Structure routes, typed data models, and client islands.", phase: "design" },
  { step: 7, title: "Design", summary: "Establish editorial typography, tokens, and responsive wireframes.", phase: "design" },
  { step: 8, title: "Project Rules", summary: "Define coding, accessibility, and truth-verification standards.", phase: "design" },
  { step: 9, title: "Task Breakdown", summary: "Split delivery into verifiable vertical slices.", phase: "design" },
  { step: 10, title: "Setup", summary: "Configure repository, strict TypeScript, lint, and test runners.", phase: "build" },
  { step: 11, title: "Development", summary: "Implement Server Components, interactive UI, and accessibility.", phase: "build" },
  { step: 12, title: "Testing", summary: "Write automated unit tests and fix edge-case defects.", phase: "build" },
  { step: 13, title: "Security Review", summary: "Audit inputs, external links, secrets, and CSP headers.", phase: "build" },
  { step: 14, title: "Code Review", summary: "Refactor shared logic, eliminate dead code, verify purity.", phase: "build" },
  { step: 15, title: "Preview Deployment", summary: "Verify static output and routes in a staging environment.", phase: "ship" },
  { step: 16, title: "QA Testing", summary: "Test keyboard flows, mobile viewports (360px+), and print layout.", phase: "ship" },
  { step: 17, title: "Production Deploy", summary: "Publish independently with zero impact on other live systems.", phase: "ship" },
  { step: 18, title: "Monitoring", summary: "Observe Core Web Vitals, errors, and runtime behavior.", phase: "ship" },
  { step: 19, title: "Iteration", summary: "Refine features and documentation from real feedback.", phase: "ship" },
];

const FILTERS: Array<{ id: PhaseFilter; label: string }> = [
  { id: "all", label: "All 19 steps" },
  { id: "discover", label: "01–04 · Discover" },
  { id: "design", label: "05–09 · Design" },
  { id: "build", label: "10–14 · Build & Review" },
  { id: "ship", label: "15–19 · Ship & Iterate" },
];

export function WorkflowLifecycle() {
  const [filter, setFilter] = useState<PhaseFilter>("all");
  const reduceMotion = useMotionPreference();
  const visible =
    filter === "all" ? WORKFLOW_STAGES : WORKFLOW_STAGES.filter((stage) => stage.phase === filter);

  return (
    <section className="editorial-card p-6 sm:p-8" aria-label="19-step engineering workflow">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="section-eyebrow">End-to-End Execution Pipeline</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            19 steps from Idea to Iteration
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[var(--text-secondary)]">
            Every build follows a disciplined sequence — from defining the user and PRD to security review, responsive QA, deployment, and continuous iteration.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter workflow stages">
          {FILTERS.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(item.id)}
                className={`relative inline-flex min-h-[44px] items-center justify-center rounded-full px-3 py-1.5 font-mono text-xs transition sm:min-h-0 ${
                  active
                    ? "text-[var(--dark-text)]"
                    : "border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:text-[var(--text)]"
                }`}
              >
                {active && (
                  <m.span
                    layoutId={reduceMotion ? undefined : "workflow-filter-pill"}
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 420, damping: 34 }
                    }
                    className="absolute inset-0 rounded-full bg-[var(--dark-surface)]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((stage) => (
          <li
            key={stage.step}
            className="flex items-start gap-3.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4"
          >
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] font-mono text-xs font-semibold text-[var(--accent)]">
              {String(stage.step).padStart(2, "0")}
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--text)]">
                {stage.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {stage.summary}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
