"use client";

import { Calendar, CheckCircle2, Circle } from "lucide-react";

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  description: string;
  type: "project" | "learning" | "milestone";
  status: "completed" | "ongoing";
  tags?: string[];
}

interface TimelineProps {
  events: TimelineEvent[];
}

export function Timeline({ events }: TimelineProps) {
  const getTypeColor = (type: TimelineEvent["type"]) => {
    switch (type) {
      case "project":
        return "text-[var(--accent)]";
      case "learning":
        return "text-blue-500";
      case "milestone":
        return "text-green-500";
      default:
        return "text-[var(--text-secondary)]";
    }
  };

  const getTypeLabel = (type: TimelineEvent["type"]) => {
    switch (type) {
      case "project":
        return "Project";
      case "learning":
        return "Learning";
      case "milestone":
        return "Milestone";
      default:
        return "";
    }
  };

  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-[19px] top-0 h-full w-0.5 bg-[var(--border)] md:left-1/2" />

      <div className="space-y-8">
        {events.map((event, index) => (
          <div
            key={event.id}
            className={`relative flex gap-6 ${
              index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
            }`}
          >
            {/* Content */}
            <div className={`min-w-0 flex-1 pl-14 md:pl-0 ${index % 2 === 0 ? "md:text-right" : ""}`}>
              <div
                className={`editorial-card inline-block w-full md:w-[calc(100%-2rem)] p-5 ${
                  index % 2 === 0 ? "md:mr-8" : "md:ml-8"
                }`}
              >
                <div
                  className={`mb-2 flex items-center gap-2 ${
                    index % 2 === 0 ? "md:flex-row-reverse md:justify-end" : ""
                  }`}
                >
                  <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 font-mono text-xs text-[var(--text-secondary)]">
                    {getTypeLabel(event.type)}
                  </span>
                  <div className="flex items-center gap-1 font-mono text-xs text-[var(--text-secondary)]">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <time dateTime={event.date}>{event.date}</time>
                  </div>
                </div>

                <h3
                  className={`text-lg font-semibold tracking-tight text-[var(--text)] ${
                    index % 2 === 0 ? "md:text-right" : ""
                  }`}
                >
                  {event.title}
                </h3>

                <p
                  className={`mt-2 text-sm leading-relaxed text-[var(--text-secondary)] ${
                    index % 2 === 0 ? "md:text-right" : ""
                  }`}
                >
                  {event.description}
                </p>

                {event.tags && event.tags.length > 0 && (
                  <div
                    className={`mt-3 flex flex-wrap gap-1.5 ${
                      index % 2 === 0 ? "md:justify-end" : ""
                    }`}
                  >
                    {event.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-xs text-[var(--accent)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div
                  className={`mt-3 flex items-center gap-2 text-xs ${
                    index % 2 === 0 ? "md:justify-end" : ""
                  }`}
                >
                  {event.status === "completed" ? (
                    <>
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-green-500"
                        aria-hidden="true"
                      />
                      <span className="font-medium text-green-600">Completed</span>
                    </>
                  ) : (
                    <>
                      <Circle
                        className="h-3.5 w-3.5 text-[var(--accent)]"
                        aria-hidden="true"
                      />
                      <span className="font-medium text-[var(--accent)]">Ongoing</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Timeline dot */}
            <div className="absolute left-0 top-0 md:left-1/2 md:-translate-x-1/2">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full border-4 border-[var(--bg)] ${getTypeColor(
                  event.type
                )} bg-[var(--surface)]`}
              >
                {event.status === "completed" ? (
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Circle className="h-5 w-5" aria-hidden="true" />
                )}
              </div>
            </div>

            {/* Spacer for alternating layout */}
            <div className="hidden flex-1 md:block" />
          </div>
        ))}
      </div>
    </div>
  );
}

// Verified project and learning milestones without fabricated historical dates.
export const defaultTimelineEvents: TimelineEvent[] = [
  {
    id: "timeline-work",
    date: "Jul 2025",
    title: "Software Developer at Shubham Infotech",
    description:
      "Building and deploying client web applications: MLM platforms, e-commerce stores, NGO portals and student management systems.",
    type: "milestone",
    status: "ongoing",
    tags: ["Laravel", "MySQL", "Python", "PostgreSQL"],
  },
  {
    id: "timeline-1",
    date: "Active",
    title: "LearningHub Platform Exploration",
    description:
      "Designing and iterating on an e-learning platform with Django REST Framework modular domain apps, Flutter/React clients, and a public Cloudflare Pages preview.",
    type: "project",
    status: "ongoing",
    tags: ["Django REST", "Flutter", "React", "PostgreSQL"],
  },
  {
    id: "timeline-2",
    date: "Verified",
    title: "Editorial Portfolio & Online Résumé",
    description:
      "Built a static-first portfolio and A4 printable résumé in Next.js 16 App Router, TypeScript, and Tailwind CSS with keyboard navigation and local arcade experiments.",
    type: "project",
    status: "completed",
    tags: ["Next.js 16", "TypeScript", "Tailwind CSS"],
  },
  {
    id: "timeline-3",
    date: "Ongoing",
    title: "Full-Stack Architecture & Testing Practice",
    description:
      "Deepening backend API modeling, relational schemas, caching/task queues, and automated UI/accessibility testing through hands-on projects.",
    type: "learning",
    status: "ongoing",
    tags: ["APIs", "Databases", "Testing"],
  },
  {
    id: "timeline-4",
    date: "Foundation",
    title: "Core Web & Software Engineering Fundamentals",
    description:
      "Established practical foundations in semantic HTML, CSS systems, JavaScript/TypeScript, Python, and Git workflows before expanding into full-stack builds.",
    type: "milestone",
    status: "completed",
    tags: ["HTML", "CSS", "TypeScript", "Git"],
  },
];
