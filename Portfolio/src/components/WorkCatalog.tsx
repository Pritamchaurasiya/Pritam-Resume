"use client";

import Image from "next/image";
import Link from "@/components/IntentLink";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, LayoutGrid, Plus, Search, Table2, X } from "lucide-react";
import type { Project, ProjectCategory } from "@/types/portfolio";
import { ProjectModal } from "@/components/ProjectModal";
import { useOptionalPortfolioUI, usePortfolioUI } from "@/components/providers/PortfolioProviders";

interface WorkCatalogProps {
  projects: Project[];
}

type CategoryFilter = "all" | ProjectCategory;
type ViewMode = "cards" | "matrix";

const FILTERS: readonly { id: CategoryFilter; label: string }[] = [
  { id: "all", label: "All systems" },
  { id: "product", label: "Product" },
  { id: "open-source", label: "Open source" },
  { id: "experiment", label: "Experiment" },
];

export function WorkCatalog({ projects }: WorkCatalogProps) {
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("cards");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const { playSound } = usePortfolioUI();
  const ui = useOptionalPortfolioUI();
  const reduceMotion = ui?.preferences?.reduceMotion ?? false;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (filter !== "all" && p.category !== filter) return false;
      if (!q) return true;
      const haystack = [
        p.title,
        p.tagline,
        p.description,
        p.statusLabel,
        ...p.technologies,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [filter, projects, query]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="section-eyebrow">Verified Repository Catalog</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text)]">
            All documented projects &amp; experiments
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 sm:flex-initial">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search stack or project..."
              aria-label="Search projects by keyword or technology"
              className="h-9 w-full rounded-full border border-[var(--border)] bg-[var(--surface)] pr-8 pl-9 font-mono text-xs text-[var(--text)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear project search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5 text-[var(--text-secondary)] hover:text-[var(--text)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Catalog display layout"
            className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] p-0.5"
          >
            {(
              [
                { id: "cards", label: "Cards", Icon: LayoutGrid },
                { id: "matrix", label: "Spec Matrix", Icon: Table2 },
              ] as const
            ).map(({ id, label, Icon }) => {
              const selected = viewMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    playSound("tick");
                    setViewMode(id);
                  }}
                  aria-pressed={selected}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] transition ${
                    selected
                      ? "bg-[var(--accent)] font-medium text-white"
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

      {/* Category tabs row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex flex-wrap gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-1.5"
        >
          {FILTERS.map((item) => {
            const active = filter === item.id;
            const count =
              item.id === "all"
                ? projects.length
                : projects.filter((p) => p.category === item.id).length;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  playSound("tick");
                  setFilter(item.id);
                }}
                className={`relative rounded-xl px-3.5 py-1.5 font-mono text-xs transition ${
                  active
                    ? "text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="work-filter-pill"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 420, damping: 34 }
                    }
                    className="absolute inset-0 rounded-xl bg-[var(--accent)]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">
                  {item.label} ({count})
                </span>
              </button>
            );
          })}
        </div>

        <p className="font-mono text-xs text-[var(--text-secondary)]">
          Showing {visible.length} of {projects.length} documented system(s)
        </p>
      </div>

      {visible.length === 0 ? (
        <div className="editorial-card flex flex-col items-center justify-center p-10 text-center">
          <p className="text-base font-medium text-[var(--text)]">
            No documented projects match &ldquo;{query}&rdquo;
          </p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Clear the search filter or switch category tabs to view all repositories.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFilter("all");
            }}
            className="mt-4 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-1.5 font-mono text-xs text-[var(--text)] transition hover:border-[var(--accent)]"
          >
            Reset filters
          </button>
        </div>
      ) : viewMode === "matrix" ? (
        <div className="editorial-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--bg)] font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                  <th className="px-5 py-3.5">System</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Primary Stack</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {visible.map((project) => (
                  <tr key={project.id} className="transition hover:bg-[var(--bg)]/70">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-sm text-[var(--text)]">{project.title}</p>
                      <p className="mt-0.5 text-[var(--text-secondary)]">{project.tagline}</p>
                    </td>
                    <td className="px-4 py-4 font-mono uppercase text-[var(--text-secondary)]">
                      {project.category}
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--accent)]">
                        {project.statusLabel}
                      </span>
                    </td>
                    <td className="px-4 py-4 font-mono text-[11px] text-[var(--text)]">
                      {project.technologies.slice(0, 4).join(" · ")}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          playSound("open");
                          setSelectedProject(project);
                        }}
                        aria-label={`Inspect ${project.title} architecture`}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono text-[11px] text-[var(--text)] transition hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {visible.map((project, index) => {
            const isExternalLive = Boolean(
              project.liveUrl && /^https?:\/\//i.test(project.liveUrl),
            );
            return (
              <motion.article
                key={project.id}
                layout={!reduceMotion}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="editorial-card group flex flex-col justify-between overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/60"
              >
                <div>
                  <div className="relative aspect-[16/10] overflow-hidden border-b border-[var(--border)] bg-[var(--surface-muted)]">
                    {project.image && (
                      <Image
                        src={project.image}
                        alt={project.imageAlt ?? `${project.title} preview`}
                        width={1200}
                        height={750}
                        loading={index === 0 ? "eager" : undefined}
                        className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                      />
                    )}
                    <span className="absolute top-3 left-3 rounded-full border border-[var(--border)] bg-[var(--surface)]/92 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--text)] backdrop-blur-xs">
                      {project.statusLabel}
                    </span>
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-semibold tracking-tight text-[var(--text)]">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {project.description}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.technologies.slice(0, 5).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] px-6 py-4">
                  <div className="flex flex-wrap gap-3 font-mono text-xs">
                    {project.liveUrl &&
                      (isExternalLive ? (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                        >
                          <span>Live demo</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <Link
                          href={project.liveUrl}
                          className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                        >
                          <span>Open route</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      ))}
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text)]"
                      >
                        <span>GitHub</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      playSound("open");
                      setSelectedProject(project);
                    }}
                    aria-label={`Inspect ${project.title} architecture`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 font-mono text-xs text-[var(--text)] transition hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Inspect</span>
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
}
