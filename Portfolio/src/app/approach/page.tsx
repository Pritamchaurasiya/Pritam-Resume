import { MotionFeatures } from "@/components/motion/MotionFeatures";
import { pageMetadata } from "@/lib/pageMetadata";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { portfolio } from "@/data/portfolio";
import { WorkflowLifecycle } from "@/components/approach/WorkflowLifecycle";

export const metadata = pageMetadata("/approach/", "Approach", "How Pritam Chaurasiya takes an idea from discovery and architecture to testing, security review, deployment, and iteration.");

export default function ApproachPage() {
  return (
    <MotionFeatures>
      <div className="py-12 sm:py-16">
        <div className="editorial-container space-y-14">
          <header className="max-w-3xl border-b border-[var(--border)] pb-8">
            <p className="section-eyebrow">Development Methodology</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
              How an idea becomes a product.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
              A calm, repeatable four-phase loop backed by a 19-step engineering workflow from problem discovery through security review, QA testing, and iteration.
            </p>
          </header>

          <section className="grid gap-5 md:grid-cols-2">
            {portfolio.approach.map((step) => (
              <article key={step.number} className="editorial-card flex flex-col justify-between p-6 sm:p-8">
                <div>
                  <p className="font-mono text-xs font-semibold text-[var(--accent)]">
                    STAGE {step.number}
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight">{step.title}</h2>
                  <p className="mt-2 text-base text-[var(--text)]">{step.summary}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">{step.details}</p>
                </div>
                <ul className="mt-6 flex flex-wrap gap-2 border-t border-[var(--border)] pt-4">
                  {step.touchpoints.map((tp) => (
                    <li
                      key={tp}
                      className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 font-mono text-xs text-[var(--text)]"
                    >
                      {tp}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </section>

          <WorkflowLifecycle />

          <section className="editorial-card p-6 sm:p-8">
            <p className="section-eyebrow">Guiding Principles</p>
            <div className="mt-4 divide-y divide-[var(--border)]">
              {portfolio.principles.map((p, idx) => (
                <div key={p.title} className="grid gap-2 py-4 sm:grid-cols-[3rem_1fr_1fr] sm:items-baseline">
                  <span className="font-mono text-xs text-[var(--accent)]">0{idx + 1}</span>
                  <h3 className="font-semibold text-[var(--text)]">{p.title}</h3>
                  <p className="text-sm text-[var(--text-secondary)]">{p.detail}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3 border-t border-[var(--border)] pt-5">
              <Link
                href="/work/"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
              >
                <span>See this applied in Work</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </MotionFeatures>
  );
}
