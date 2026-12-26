"use client";

import { useId, useState } from "react";
import { Code2, Paintbrush, Database, Wrench, TrendingUp } from "lucide-react";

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
  const group = useId();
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

  const current =
    categories.find((c) => c.id === activeCategory) ?? categories[0]!;

  return (
    <div className="editorial-card p-6 sm:p-8">
      <div
        className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-4"
        role="tablist"
        aria-label="Skill categories"
      >
        {categories.map((category, index) => {
          const selected = category.id === activeCategory;
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              id={group + "-" + category.id}
              aria-controls={group + "-panel"}
              tabIndex={selected ? 0 : -1}
              aria-selected={selected}
              onKeyDown={(event) => {
                const next = {
                  ArrowLeft:
                    (index + categories.length - 1) % categories.length,
                  ArrowRight: (index + 1) % categories.length,
                  Home: 0,
                  End: categories.length - 1,
                }[event.key];
                if (next == null) return;
                event.preventDefault();
                const id = categories[next]!.id;
                setActiveCategory(id);
                document.getElementById(group + "-" + id)?.focus();
              }}
              onClick={() => setActiveCategory(category.id)}
              className={`relative inline-flex min-h-11 items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                selected
                  ? "bg-[var(--dark-surface)] text-[var(--dark-text)]"
                  : "border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:text-[var(--text)]"
              }`}
            >
              <span className="relative z-10 inline-flex items-center gap-2">
                {category.icon}
                <span>{category.title}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={group + "-panel"}
        aria-labelledby={group + "-" + current.id}
        tabIndex={0}
        className="mt-5"
      >
        <div key={current.id} className="skill-entry">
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
        </div>
      </div>
    </div>
  );
}
