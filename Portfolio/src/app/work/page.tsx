import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { portfolio, getFeaturedProject } from "@/data/portfolio";
import { FeaturedCaseStudy } from "@/components/work/FeaturedCaseStudy";
import { WorkCatalog } from "@/components/WorkCatalog";
import { Reveal } from "@/components/motion/Reveal";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Interactive case studies, system topology, and documented repositories by Pritam Chaurasiya, led by LearningHub.",
  alternates: { canonical: "/work/" },
};

export default function WorkPage() {
  const featured = getFeaturedProject();
  const totalSystems = portfolio.projects.length;
  const verifiedCount = portfolio.projects.filter((p) => p.status === "verified").length;
  const inProgressCount = portfolio.projects.filter((p) => p.status === "in-progress").length;
  const uniqueTechCount = new Set(portfolio.projects.flatMap((p) => p.technologies)).size;

  return (
    <div className="py-12 sm:py-16">
      <div className="editorial-container space-y-16">
        <header className="space-y-8 border-b border-[var(--border)] pb-8">
          <div className="max-w-3xl">
            <p className="section-eyebrow">Work &amp; Projects</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
              Real builds, honestly documented.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
              Every system listed here maps directly to inspectable repositories and separates what is implemented from what is actively in progress or planned.
            </p>
          </div>

          {/* Grounded dynamic counts derived from src/data/portfolio.ts */}
          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Documented Systems", value: String(totalSystems), hint: "Product, OSS & experiments" },
              { label: "Verified Active", value: String(verifiedCount), hint: "Live on this site" },
              { label: "In Active Build", value: String(inProgressCount), hint: "LearningHub workspaces" },
              { label: "Technologies Used", value: String(uniqueTechCount), hint: "Across documented repos" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="editorial-card flex flex-col justify-between p-4"
              >
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                  {stat.label}
                </dt>
                <dd className="mt-2 flex items-baseline justify-between gap-2">
                  <span className="font-mono text-2xl font-semibold text-[var(--text)]">
                    {stat.value}
                  </span>
                  <span className="text-xs text-[var(--text-secondary)]">{stat.hint}</span>
                </dd>
              </div>
            ))}
          </dl>
        </header>

        <FeaturedCaseStudy project={featured} />

        <section aria-label="Documented project catalog">
          <WorkCatalog projects={portfolio.projects} />
        </section>

        <Reveal>
          <section className="editorial-card flex flex-wrap items-center justify-between gap-6 p-6 sm:p-8">
            <div className="max-w-xl">
              <p className="section-eyebrow">Engineering Context</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text)]">
                Want to see the process behind these builds?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                Explore the 19-step engineering lifecycle on Approach, try interactive tools inside Playground, or view the A4 web résumé.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/approach/"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
              >
                <span>Engineering Approach</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/resume/"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--text)]"
              >
                <span>Open Résumé</span>
              </Link>
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
}
