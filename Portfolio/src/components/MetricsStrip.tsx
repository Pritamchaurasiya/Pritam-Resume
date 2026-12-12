import { portfolio } from "@/data/portfolio";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";

/**
 * Editorial engineering proof strip presenting capabilities cleanly with
 * staggered scroll choreography and zero fabricated traffic/company logos.
 */
export function MetricsStrip() {
  return (
    <section
      aria-label="Engineering Proof Strip"
      className="border-b border-[var(--border)] py-16 sm:py-24"
    >
      <div className="editorial-container space-y-10">
        <Reveal>
          <div className="max-w-3xl">
            <p className="section-eyebrow">Engineering Depth</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[var(--text)] sm:text-4xl">
              Built from real repositories — documented with zero guesswork.
            </h2>
          </div>
        </Reveal>

        <RevealGroup className="grid gap-5 md:grid-cols-3">
          {portfolio.capabilities.map((cap) => (
            <RevealItem key={cap.number}>
              <article className="editorial-card flex h-full flex-col justify-between p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/50">
                <div>
                  <p className="font-mono text-xs font-medium text-[var(--accent)]">{cap.number}</p>
                  <h3 className="mt-2 text-xl font-semibold tracking-tight text-[var(--text)]">
                    {cap.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {cap.summary}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-4">
                  {cap.projectStack.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text)]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </article>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
