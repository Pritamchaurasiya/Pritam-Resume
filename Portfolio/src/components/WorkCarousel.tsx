"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Plus } from "lucide-react";
import type { Project } from "@/types/portfolio";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";
import { ProjectModal } from "@/components/ProjectModal";

interface WorkCarouselProps {
  projects: Project[];
}

function getRepoOrDomainLabel(project: Project): string {
  const source = project.liveUrl ?? project.githubUrl ?? "/work/";
  return source.replace(/^https?:\/\//i, "");
}

function getBadgeLabel(category: Project["category"]): string {
  if (category === "product") return "Product";
  if (category === "open-source") return "Open source";
  return "Experiment";
}

export function WorkCarousel({ projects }: WorkCarouselProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const trackFillRef = useRef<HTMLDivElement>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; scrollLeft: number } | null>(null);
  const movedRef = useRef(false);
  const { playSound } = usePortfolioUI();

  const updateTrackProgress = () => {
    const rail = railRef.current;
    const fill = trackFillRef.current;
    if (!rail || !fill) return;
    const maxScroll = Math.max(1, rail.scrollWidth - rail.clientWidth);
    const ratio = Math.min(1, Math.max(0.2, 0.2 + (rail.scrollLeft / maxScroll) * 0.8));
    fill.style.transform = `scaleX(${ratio.toFixed(3)})`;
  };

  const stepScroll = (direction: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) return;
    playSound("tick");
    rail.scrollBy({
      left: direction * Math.max(300, Math.round(rail.clientWidth * 0.72)),
      behavior: "smooth",
    });
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    if (!rail || event.pointerType === "touch" || event.button !== 0) return;
    const target = event.target as HTMLElement;
    if (target.closest("a, button")) return;
    dragStartRef.current = { x: event.clientX, scrollLeft: rail.scrollLeft };
    movedRef.current = false;
    setDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    const start = dragStartRef.current;
    if (!rail || !start) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) > 4) movedRef.current = true;
    rail.scrollLeft = start.scrollLeft - dx;
  };

  const endDrag = () => {
    dragStartRef.current = null;
    setDragging(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      stepScroll(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepScroll(-1);
    }
  };

  return (
    <section
      id="work" style={{ scrollMarginTop: 64 }}
      aria-label="Selected Work Showcase"
      className="border-b border-[var(--border)] bg-[var(--surface)] py-16 sm:py-24"
    >
      <div className="editorial-container space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-eyebrow">01 / Projects</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[var(--text)] sm:text-4xl">
              Selected work
            </h2>
          </div>

          <div className="flex items-center gap-2" role="group" aria-label="Carousel controls">
            <button
              type="button"
              onClick={() => stepScroll(-1)}
              aria-label="Previous project card"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => stepScroll(1)}
              aria-label="Next project card"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          ref={railRef}
          tabIndex={0}
          role="region"
          aria-label="Draggable project showcase rail — use arrow keys or drag horizontally"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onScroll={updateTrackProgress}
          onKeyDown={handleKeyDown}
          className={`no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3 focus-visible:outline-none ${
            dragging ? "cursor-grabbing select-none" : "cursor-grab"
          }`}
          style={{ touchAction: dragging ? "none" : "auto", scrollSnapType: dragging ? "none" : undefined }}
        >
          {projects.map((project, index) => (
            <article
              key={project.id}
              className="editorial-card group flex w-[min(86vw,380px)] shrink-0 snap-start flex-col justify-between overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/60"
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
                      draggable={false} className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    />
                  )}
                  <span className="absolute top-3 left-3 rounded-full border border-[var(--border)] bg-[var(--surface)]/92 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--text)] backdrop-blur-xs">
                    {getBadgeLabel(project.category)}
                  </span>
                </div>

                <div className="p-5">
                  <p className="truncate font-mono text-[11px] text-[var(--text-secondary)]">
                    {getRepoOrDomainLabel(project)}
                  </p>
                  <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-[var(--text)]">
                    {project.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {project.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border)] px-5 py-3.5">
                <div className="flex flex-wrap gap-1.5">
                  {project.technologies.slice(0, 2).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (movedRef.current) return;
                    playSound("open");
                    setSelectedProject(project);
                  }}
                  aria-label={`Open ${project.title} details`}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] transition hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="flex items-center justify-between gap-4">
          <div
            aria-hidden="true"
            className="h-[3px] w-40 overflow-hidden rounded-full bg-[var(--border)]"
          >
            <div
              ref={trackFillRef}
              className="h-full w-full origin-left bg-[var(--accent)] transition-transform duration-150"
              style={{ transform: "scaleX(0.2)" }}
            />
          </div>

          <Link
            href="/work/"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)] hover:underline"
          >
            <span>Open full /work/ archive</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
}
