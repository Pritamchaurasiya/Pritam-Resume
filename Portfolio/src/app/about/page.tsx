import { generateOrganizationSchema } from "@/lib/seo";
import { pageMetadata } from "@/lib/pageMetadata";
import Link from "@/components/IntentLink";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { portfolio } from "@/data/portfolio";
import { FactsCard } from "@/components/profile/FactsCard";
import { StackWindows } from "@/components/profile/StackWindows";
import s from "@/components/profile/Profile.module.css";

export const metadata = pageMetadata("/about/", "About", portfolio.identity.aboutSupporting);

export default function AboutPage() {
  return (
    <div className="py-12 sm:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(generateOrganizationSchema(portfolio))}} />
      <div className="editorial-container space-y-16">
        <header className="grid items-start gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
          <div>
            <p className={s.eyebrow}>About</p>
            <h1 className={`${s.title} ${s.statement}`}>{portfolio.about.headline}</h1>
            <div className="mt-6 max-w-[62ch] space-y-4 leading-relaxed text-[var(--text-secondary)]">
              {portfolio.about.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                href="/resume/"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
              >
                <span>Open Résumé</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              {[
                { label: "GitHub", href: portfolio.contact.githubUrl },
                { label: "LinkedIn", href: portfolio.contact.linkedinUrl },
              ].map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-[var(--accent)] hover:underline"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <FactsCard />
        </header>

        <section className="grid items-start gap-10 border-t border-[var(--border)] pt-12 lg:grid-cols-[1.4fr_0.9fr]">
          <div>
            <p className={s.eyebrow}>Experience</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight">Client work and my own projects</h2>
            <div className="mt-5 space-y-4">
              {portfolio.experience.items.map((item) => (
                <article
                  key={item.role}
                  className={`editorial-card p-6 ${item.type === "employment" ? "border-l-[3px] border-l-[var(--accent)]" : ""}`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-base font-semibold text-[var(--text)]">{item.role}</h3>
                    <span className="font-mono text-xs text-[var(--text-secondary)]">{item.period}</span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-[var(--accent)]">{item.context}</p>
                  <ul className="mt-3 space-y-1.5 text-sm text-[var(--text-secondary)]">
                    {item.points.map((point) => (
                      <li key={point}>• {point}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>

          <div className="editorial-card p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-semibold">What I’m learning</h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">{portfolio.identity.currentFocus}</p>
            <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technical interests">
              {portfolio.identity.interests.map((interest) => (
                <li
                  key={interest}
                  className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs"
                >
                  {interest}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <StackWindows />
      </div>
    </div>
  );
}
