import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { portfolio } from "@/data/portfolio";
import { SkillsVisualization } from "@/components/skills/SkillsVisualization";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Pritam Chaurasiya — student developer exploring web technologies, software engineering, and practical product development.",
  alternates: { canonical: "/about/" },
};

export default function AboutPage() {
  return (
    <div className="py-12 sm:py-16">
      <div className="editorial-container space-y-14">
        <header className="grid items-center gap-8 border-b border-[var(--border)] pb-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="section-eyebrow">About</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
              {portfolio.identity.fullName}
            </h1>
            <p className="mt-3 font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
              {portfolio.identity.positioning}
            </p>
            <p className="mt-5 text-base leading-relaxed text-[var(--text-secondary)]">
              {portfolio.identity.aboutSupporting}
            </p>
          </div>

          <div className="editorial-card flex items-center gap-5 p-5">
            <Image
              src={portfolio.identity.portraitSrc}
              alt={portfolio.identity.portraitAlt}
              width={112}
              height={112}
              className="h-24 w-24 shrink-0 rounded-2xl border border-[var(--border)] object-cover object-[50%_18%] sm:h-28 sm:w-28"
            />
            <div className="space-y-1.5 text-sm">
              <p className="font-semibold text-[var(--text)]">{portfolio.identity.manifesto}</p>
              <p className="font-mono text-xs text-[var(--text-secondary)]">
                Central config: src/data/portfolio.ts
              </p>
            </div>
          </div>
        </header>

        <section className="grid gap-10 lg:grid-cols-2">
          <div className="space-y-6">
            <div>
              <p className="section-eyebrow">Education (Editable)</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">Academic &amp; Learning Journey</h2>
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                {portfolio.education.placeholderNotice}
              </p>
            </div>

            {portfolio.education.entries.map((entry) => (
              <article key={entry.program} className="editorial-card p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-[var(--text)]">{entry.program}</h3>
                  <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--accent)]">
                    {entry.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  {entry.institution} · {entry.period}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">{entry.notes}</p>
              </article>
            ))}

            <div>
              <p className="section-eyebrow mb-3">Verified Project &amp; Learning Activities</p>
              <div className="space-y-4">
                {portfolio.experience.items.map((item) => (
                  <article key={item.role} className="editorial-card p-6">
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
          </div>

          <div className="space-y-6">
            <div className="editorial-card p-6">
              <p className="section-eyebrow mb-4">Profile Details</p>
              <dl className="divide-y divide-[var(--border)] text-sm">
                <div className="py-3">
                  <dt className="font-mono text-xs text-[var(--text-secondary)]">Location</dt>
                  <dd className="mt-1 text-[var(--text)]">
                    {portfolio.identity.location.confirmed
                      ? portfolio.identity.location.value
                      : `${portfolio.identity.location.value} — ${portfolio.identity.location.placeholderNote}`}
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="font-mono text-xs text-[var(--text-secondary)]">Current Focus</dt>
                  <dd className="mt-1 text-[var(--text)]">{portfolio.identity.currentFocus}</dd>
                </div>
                <div className="py-3">
                  <dt className="font-mono text-xs text-[var(--text-secondary)]">Technical Interests</dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {portfolio.identity.interests.map((interest) => (
                      <span
                        key={interest}
                        className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs"
                      >
                        {interest}
                      </span>
                    ))}
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="font-mono text-xs text-[var(--text-secondary)]">Links</dt>
                  <dd className="mt-2 flex flex-wrap gap-4">
                    <a
                      href={portfolio.contact.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
                    >
                      <span>GitHub</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href={portfolio.contact.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
                    >
                      <span>LinkedIn</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="editorial-card flex flex-wrap items-center justify-between gap-4 p-6">
              <div>
                <h2 className="text-lg font-semibold">Want the structured CV view?</h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  View or print the A4-optimized online résumé.
                </p>
              </div>
              <Link
                href="/resume/"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
              >
                <span>Open Résumé</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <section className="space-y-4 border-t border-[var(--border)] pt-10">
          <div>
            <p className="section-eyebrow">Technical Stack</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">
              Skills &amp; active learning areas
            </h2>
          </div>
          <SkillsVisualization skills={portfolio.resume.skills} />
        </section>
      </div>
    </div>
  );
}
