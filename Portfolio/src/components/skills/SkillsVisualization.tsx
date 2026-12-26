"use client";

import { useState } from "react";
import * as m from "motion/react-m";
import { Code2, Paintbrush, Database, Wrench, TrendingUp } from "lucide-react";
import { useOptionalPortfolioUI } from "@/components/providers/PortfolioProviders";

interface SkillCategory {
  id: string;
  title: string;
  icon: React.ReactNode;
  items: string[];
  note: string;
}

interface SkillsVisualizationProps {
  skills: {
    languages: string[];
    frontend: string[];
    backendAndData: string[];
    toolingAndDevops: string[];
    currentlyDeepening: string[];
  };
}

export function SkillsVisualization({ skills }: SkillsVisualizationProps) {
  const [activeCategory, setActiveCategory] = useState<string>("languages");
  const ui = useOptionalPortfolioUI();
  const reduceMotion = ui?.preferences?.reduceMotion ?? false;

  const categories: SkillCategory[] = [
    {
      id: "languages",
      title: "Languages",
      icon: <Code2 className="h-5 w-5" aria-hidden="true" />,
      items: skills.languages,
      note: "Core programming and markup languages used across web and project work.",
    },
    {
      id: "frontend",
      title: "Frontend",
      icon: <Paintbrush className="h-5 w-5" aria-hidden="true" />,
      items: skills.frontend,
      note: "Interface frameworks and responsive UI engineering.",
    },
    {
      id: "backend",
      title: "Backend & Data",
      icon: <Database className="h-5 w-5" aria-hidden="true" />,
      items: skills.backendAndData,
      note: "Documented backend and data technologies explored in LearningHub.",
    },
    {
      id: "tooling",
      title: "Tooling & DevOps",
      icon: <Wrench className="h-5 w-5" aria-hidden="true" />,
      items: skills.toolingAndDevops,
      note: "Version control, containers, CI workflows, and static hosting.",
    },
    {
      id: "learning",
      title: "Currently Deepening",
      icon: <TrendingUp className="h-5 w-5" aria-hidden="true" />,
      items: skills.currentlyDeepening,
      note: "Active focus areas under continuous study and practice.",
    },
  ];

  const current = categories.find((c) => c.id === activeCategory) ?? categories[0]!;

  return (
    <div className="editorial-card p-6 sm:p-8">
      <div className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-4" role="tablist" aria-label="Skill categories">
        {categories.map((category) => {
          const selected = category.id === activeCategory;
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveCategory(category.id)}
              className={`relative inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                selected
                  ? "text-[var(--dark-text)]"
                  : "border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:text-[var(--text)]"
              }`}
            >
              {selected && (
                <m.span
                  layoutId="skills-tab-pill"
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 390, damping: 32 }
                  }
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-[var(--dark-surface)]"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-2">
                {category.icon}
                <span>{category.title}</span>
              </span>
            </button>
          );
        })}
      </div>

      <m.div
        key={current.id}
        initial={reduceMotion ? false : { opacity: 0.55, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="mt-5"
      >
        <p className="text-sm text-[var(--text-secondary)]">{current.note}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {current.items.map((item) => (
            <span
              key={item}
              className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 font-mono text-xs text-[var(--text)]"
            >
              {item}
            </span>
          ))}
        </div>
      </m.div>
    </div>
  );
}
