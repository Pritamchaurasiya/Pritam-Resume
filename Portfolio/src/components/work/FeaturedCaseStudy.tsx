"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  Clock,
  Compass,
  Cpu,
  Database,
  Layers,
  ShieldCheck,
} from "lucide-react";
import type { Project } from "@/types/portfolio";
import { useOptionalPortfolioUI } from "@/components/providers/PortfolioProviders";
import { Reveal } from "@/components/motion/Reveal";

interface SystemNode {
  readonly id: string;
  readonly layer: string;
  readonly title: string;
  readonly repoPath: string;
  readonly summary: string;
  readonly stack: readonly string[];
  readonly status: string;
  readonly Icon: React.ComponentType<{ className?: string }>;
}

const LEARNINGHUB_NODES: readonly SystemNode[] = [
  {
    id: "clients",
    layer: "01 · Client Workspaces",
    title: "Flutter & React Web Clients",
    repoPath: "Flutter client workspace + React/Vite web frontend",
    summary:
      "Multi-surface learner interface with structured lesson paths, distraction-free study sessions, and live web preview deployed cleanly to Cloudflare Pages.",
    stack: ["Flutter / Dart", "React", "TypeScript", "Cloudflare Pages"],
    status: "Public preview deployed",
    Icon: Layers,
  },
  {
    id: "api",
    layer: "02 · Modular Backend Apps",
    title: "Django REST & Channels Core",
    repoPath: "django_backend/apps/{users,courses,ebooks,tests_engine,ai_tutor,gamification,problems,social,ecommerce}",
    summary:
      "Nine domain-isolated Django applications separating identity, courses, ebooks, assessment attempts, and contextual AI tutor chat sessions under SimpleJWT & Channels.",
    stack: ["Python", "Django REST Framework", "SimpleJWT", "Django Channels"],
    status: "Domain structure documented",
    Icon: Boxes,
  },
  {
    id: "data",
    layer: "03 · Persistence & Async Workers",
    title: "PostgreSQL, Redis & Celery",
    repoPath: "django_backend/config (Postgres + Redis + Celery worker queues)",
    summary:
      "Relational data modeling backed by PostgreSQL alongside Redis caching/message brokering and Celery background jobs, with SQLite/in-memory local fallbacks.",
    stack: ["PostgreSQL", "Redis", "Celery", "SQLite local fallback"],
    status: "Configured in repository",
    Icon: Database,
  },
  {
    id: "infra",
    layer: "04 · Containers & CI Delivery",
    title: "Docker Compose, Nginx & Actions",
    repoPath: "Dockerfile · docker-compose.yml · .github/workflows",
    summary:
      "Containerized service definitions pairing Nginx reverse proxy config with repeatable GitHub Actions checks as the project moves toward full test coverage.",
    stack: ["Docker", "Nginx", "GitHub Actions"],
    status: "In active refinement",
    Icon: ShieldCheck,
  },
];

const VERIFIED_DOMAIN_MODULES = [
  "users",
  "courses",
  "ebooks",
  "tests_engine",
  "ai_tutor",
  "gamification",
  "problems",
  "social",
  "ecommerce",
] as const;

export function FeaturedCaseStudy({ project }: { project: Project }) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(LEARNINGHUB_NODES[0]!.id);
  const [activeStatusTab, setActiveStatusTab] = useState<"all" | "implemented" | "progress" | "planned">("all");
  const ui = useOptionalPortfolioUI();
  const playSound = ui?.playSound;
  const reduceMotion = ui?.preferences?.reduceMotion ?? false;

  const activeNode =
    LEARNINGHUB_NODES.find((node) => node.id === selectedNodeId) ?? LEARNINGHUB_NODES[0]!;

  return (
    <Reveal>
      <section aria-label="Featured Project Deep Dive" className="editorial-card overflow-hidden">
        <div className="grid lg:grid-cols-[1.06fr_0.94fr]">
          {/* Left column: Visual Preview + Interactive System Topology Explorer */}
          <div className="flex flex-col justify-between gap-6 border-b border-[var(--border)] bg-[var(--bg)] p-5 sm:p-6 lg:border-r lg:border-b-0">
            <div className="space-y-5">
              {project.image && (
                <div className="group overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
                  <Image
                    src={project.image}
                    alt={project.imageAlt ?? "LearningHub preview"}
                    width={1200}
                    height={720}
                    loading="eager"
                    className="h-auto w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                  />
                </div>
              )}

              {/* Interactive System Topology Explorer */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                  <div className="flex items-center gap-2">
                    <Cpu className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    <span className="section-eyebrow">Interactive System Architecture</span>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--accent)]">
                    {activeNode.status}
                  </span>
                </div>

                <div
                  role="tablist"
                  aria-label="LearningHub architecture layers"
                  className="mt-3 grid grid-cols-2 gap-2"
                >
                  {LEARNINGHUB_NODES.map((node) => {
                    const selected = node.id === activeNode.id;
                    const Icon = node.Icon;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => {
                          setSelectedNodeId(node.id);
                          playSound?.("tick");
                        }}
                        className={`relative flex items-center gap-2 rounded-xl border px-3 py-2 text-left transition ${
                          selected
                            ? "border-[var(--accent)] text-[var(--text)]"
                            : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:border-[var(--text-secondary)] hover:text-[var(--text)]"
                        }`}
                      >
                        {selected && (
                          <motion.span
                            layoutId="lh-arch-node-pill"
                            transition={
                              reduceMotion
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 380, damping: 32 }
                            }
                            className="absolute inset-0 rounded-[11px] bg-[var(--accent-soft)]"
                            aria-hidden="true"
                          />
                        )}
                        <Icon
                          className={`relative z-10 h-3.5 w-3.5 shrink-0 ${
                            selected ? "text-[var(--accent)]" : ""
                          }`}
                          aria-hidden="true"
                        />
                        <span className="relative z-10 min-w-0 truncate font-mono text-[11px] font-medium">
                          {node.layer}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <motion.div
                  key={activeNode.id}
                  initial={reduceMotion ? false : { opacity: 0.01, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4"
                >
                  <p className="font-semibold text-sm text-[var(--text)]">{activeNode.title}</p>
                  <p className="mt-1 break-all font-mono text-[11px] text-[var(--accent)]">
                    {activeNode.repoPath}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {activeNode.summary}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {activeNode.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 font-mono text-[10.5px] text-[var(--text)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Verified Domain Apps Strip */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="section-eyebrow mb-2">
                Documented Backend Apps (django_backend/apps/)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {VERIFIED_DOMAIN_MODULES.map((mod) => (
                  <span
                    key={mod}
                    className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-1 font-mono text-[11px] text-[var(--text-secondary)]"
                  >
                    {mod}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right column: Case Study Narrative, Tech & Status Audit */}
          <div className="flex flex-col justify-between p-6 sm:p-8">
            <div className="space-y-6">
              <div>
                <span className="inline-flex rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono text-xs font-medium text-[var(--accent)]">
                  {project.statusLabel}
                </span>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--text)]">
                  {project.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {project.longDescription}
                </p>
              </div>

              <div>
                <h3 className="section-eyebrow mb-2.5">Technologies</h3>
                <div className="flex flex-wrap gap-1.5">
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

              {/* Filterable Engineering Audit */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="section-eyebrow">Verification Audit</p>
                  <div className="flex flex-wrap gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] p-0.5">
                    {(
                      [
                        { id: "all", label: "All" },
                        { id: "implemented", label: "Implemented" },
                        { id: "progress", label: "In Progress" },
                        { id: "planned", label: "Planned" },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setActiveStatusTab(tab.id);
                          playSound?.("tick");
                        }}
                        aria-pressed={activeStatusTab === tab.id}
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10.5px] transition ${
                          activeStatusTab === tab.id
                            ? "bg-[var(--accent)] text-white"
                            : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {(activeStatusTab === "all" || activeStatusTab === "implemented") && (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                      <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                        <span>Implemented in Repository</span>
                      </h3>
                      <ul className="space-y-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                        {project.highlights.implemented.map((item) => (
                          <li key={item}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {(activeStatusTab === "all" || activeStatusTab === "progress") && (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                      <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
                        <Clock className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                        <span>In Progress</span>
                      </h3>
                      <ul className="space-y-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                        {project.highlights.inProgress.map((item) => (
                          <li key={item}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {(activeStatusTab === "all" || activeStatusTab === "planned") && (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                      <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
                        <Compass className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
                        <span>Planned</span>
                      </h3>
                      <ul className="space-y-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                        {project.highlights.planned.map((item) => (
                          <li key={item}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-5">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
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
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--text)]"
                >
                  <span>GitHub Repository</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
              <Link
                href="/approach/"
                className="inline-flex items-center gap-1 font-mono text-xs text-[var(--text-secondary)] transition hover:text-[var(--accent)]"
              >
                <span>See 19-step workflow</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Reveal>
  );
}
