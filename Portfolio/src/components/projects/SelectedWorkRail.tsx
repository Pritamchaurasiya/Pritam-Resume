"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import type { Project } from "@/types/portfolio";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";
import { ProjectDrawer } from "@/components/projects/ProjectDrawer";

interface SelectedWorkRailProps {
  projects: Project[];
}

export function SelectedWorkRail({ projects }: SelectedWorkRailProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });
  const [isDragging, setIsDragging] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const { playSound } = usePortfolioUI();

  const scrollByCard = (direction: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) return;
    playSound("tick");
    const step = Math.max(300, Math.round(rail.clientWidth * 0.72));
    rail.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || (event.pointerType !== "mouse" && event.pointerType !== "touch")) return;
    const rail = railRef.current;
    if (!rail) return;
    dragState.current = {
      active: true,
      startX: event.clientX,
      scrollLeft: rail.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    if (!rail || !dragState.current.active) return;
    const delta = event.clientX - dragState.current.startX;
    if (Math.abs(delta) > 6) dragState.current.moved = true;
    rail.scrollLeft = dragState.current.scrollLeft - delta;
  };

  const handlePointerUp = () => {
    dragState.current.active = false;
    setIsDragging(false);
  };

  const openProject = (project: Project) => {
    if (dragState.current.moved) {
      dragState.current.moved = false;
      return;
    }
    playSound("open");
    setSelectedProject(project);
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="section-eyebrow">Selected Work</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Projects built from real exploration.
          </h2>
          <p className="mt-1.5 max-w-xl text-sm text-[var(--text-secondary)]">
            Drag horizontally, use trackpad or touch swipe, or step with the controls. Open any card for the verified build breakdown.
          </p>
        </div>

        <div className="flex items-center gap-2" role="group" aria-label="Scroll selected work rail">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Previous projects"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Next projects"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={railRef}
        tabIndex={0}
        aria-label="Selected work projects rail — drag or swipe horizontally to browse cards, use arrow keys to step"
        aria-roledescription="horizontal carousel"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            scrollByCard(1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            scrollByCard(-1);
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 focus:outline-none md:cursor-grab md:active:cursor-grabbing"
        style={{
          touchAction: isDragging ? "none" : "auto",
          WebkitOverflowScrolling: "touch",
        }}
      >
        {projects.map((project) => (
          <article
            key={project.id}
            className="editorial-card flex w-[min(88vw,520px)] shrink-0 snap-start flex-col overflow-hidden transition hover:border-[var(--text-secondary)]"
          >
            {project.image && (
              <div className="border-b border-[var(--border)] bg-[var(--bg)]">
                <Image
                  src={project.image}
                  alt={project.imageAlt ?? `${project.title} interface preview`}
                  width={1200}
                  height={720}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            )}

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--accent)]">
                    {project.category}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                    {project.statusLabel}
                  </span>
                </div>

                <h3 className="mt-3 text-xl font-semibold tracking-tight text-[var(--text)]">
                  {project.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {project.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--text)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                <div className="flex flex-wrap gap-3 text-xs font-medium">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                    >
                      <span>Live demo</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--text)] hover:text-[var(--accent)]"
                    >
                      <span>GitHub</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  aria-label={`Inspect ${project.title} details`}
                  onClick={() => openProject(project)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Inspect build</span>
                </button>
              </div>
            </div>
          </article>
        ))}

        {/* Honest data-driven slot for future verified projects */}
        <article className="flex w-[min(84vw,360px)] shrink-0 snap-start flex-col justify-between rounded-2xl border border-dashed border-[var(--border)] bg-[var(--bg)] p-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
              Data-driven slot · Next build
            </p>
            <h3 className="mt-3 text-lg font-semibold text-[var(--text)]">
              More real projects added as shipped.
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              This portfolio rail is driven by <code className="font-mono text-xs">src/data/portfolio.ts</code>. Placeholder projects are intentionally omitted so every card reflects verifiable code.
            </p>
          </div>
          <p className="mt-6 font-mono text-xs text-[var(--text-secondary)]">
            0 fabricated case studies
          </p>
        </article>
      </div>

      <ProjectDrawer project={selectedProject} onClose={() => setSelectedProject(null)} />
    </>
  );
}
