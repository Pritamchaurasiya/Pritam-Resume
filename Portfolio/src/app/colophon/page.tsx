import type { Metadata } from "next";
import { portfolio } from "@/data/portfolio";
import { DeveloperTerminal } from "@/components/colophon/DeveloperTerminal";

export const metadata: Metadata = {
  title: "Colophon",
  description: "How Pritam Chaurasiya's editorial portfolio was designed, structured, and built.",
  alternates: { canonical: "/colophon/" },
};

export default function ColophonPage() {
  return (
    <div className="py-12 sm:py-16">
      <div className="editorial-container space-y-14">
        <header className="max-w-3xl border-b border-[var(--border)] pb-8">
          <p className="section-eyebrow">Colophon</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
            How this website was made.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
            {portfolio.colophon.summary}
          </p>
        </header>

        <section>
          <h2 className="section-eyebrow mb-4">Technical Stack</h2>
          <div className="editorial-card divide-y divide-[var(--border)]">
            {portfolio.colophon.stack.map((row) => (
              <div key={row.layer} className="grid gap-2 p-5 sm:grid-cols-[10rem_1fr_1.4fr] sm:items-baseline">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
                  {row.layer}
                </span>
                <span className="font-semibold text-[var(--text)]">{row.choice}</span>
                <span className="text-sm text-[var(--text-secondary)]">{row.rationale}</span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="section-eyebrow mb-4">Editorial Color System</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {portfolio.colophon.palette.map((swatch) => (
              <div key={swatch.hex} className="editorial-card p-4">
                <div
                  className="h-14 w-full rounded-xl border border-[var(--border)]"
                  style={{ backgroundColor: swatch.hex }}
                  aria-hidden="true"
                />
                <p className="mt-3 font-semibold text-[var(--text)]">{swatch.name}</p>
                <p className="font-mono text-xs text-[var(--accent)]">{swatch.hex}</p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{swatch.role}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="section-eyebrow mb-4">Architecture Rules</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {portfolio.colophon.architectureRules.map((rule) => (
              <li key={rule} className="editorial-card p-5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {rule}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="section-eyebrow">Interactive CLI Inspector</h2>
            <p className="font-mono text-xs text-[var(--text-secondary)]">
              Try <code className="text-[var(--text)]">help</code>, <code className="text-[var(--text)]">stack</code>, or <code className="text-[var(--text)]">learninghub</code> · Press <code className="text-[var(--text)]">?</code> anywhere for shortcuts
            </p>
          </div>
          <DeveloperTerminal />
        </section>
      </div>
    </div>
  );
}
