import { pageMetadata } from "@/lib/pageMetadata";
import { RequestLink } from "@/components/RequestLink";
import { ArrowUpRight, Mail } from "lucide-react";
import { portfolio } from "@/data/portfolio";
import { ContactForm } from "@/components/contact/ContactForm";
import { ContactFAQ } from "@/components/contact/ContactFAQ";

export const metadata = pageMetadata("/contact/", "Contact & Web Development Enquiries", "Contact Pritam Chaurasiya about a new website, a redesign or a collaboration. Send a project brief or reach out by email.");

export default function ContactPage() {
  return (
    <div className="py-12 sm:py-16">
      <div className="editorial-container space-y-12">
        <header className="max-w-2xl border-b border-[var(--border)] pb-8">
          <p className="section-eyebrow">Contact</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
            {portfolio.contact.headline}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
            {portfolio.contact.subtext}
          </p>
          <div className="mt-5"><RequestLink /></div>
        </header>

        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="min-w-0 space-y-4">
            <a
              href={`mailto:${portfolio.contact.email}`}
              className="editorial-card block min-w-0 p-5 transition hover:border-[var(--accent)]"
            >
              <p className="section-eyebrow">Email</p>
              <p className="mt-1.5 flex min-w-0 items-center gap-2 font-mono text-sm font-medium text-[var(--accent)]">
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="break-all">{portfolio.contact.email}</span>
              </p>
            </a>

            <a
              href={portfolio.contact.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-card block min-w-0 p-5 transition hover:border-[var(--accent)]"
            >
              <p className="section-eyebrow">GitHub</p>
              <p className="mt-1.5 flex min-w-0 items-center justify-between gap-2 font-mono text-sm text-[var(--text)]">
                <span className="break-all">{portfolio.contact.githubHandle}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
              </p>
            </a>

            <a
              href={portfolio.contact.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-card block min-w-0 p-5 transition hover:border-[var(--accent)]"
            >
              <p className="section-eyebrow">LinkedIn</p>
              <p className="mt-1.5 flex min-w-0 items-center justify-between gap-2 font-mono text-sm text-[var(--text)]">
                <span className="break-all">{portfolio.contact.linkedinLabel}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
              </p>
            </a>

            <div className="editorial-card p-5">
              <p className="section-eyebrow">What Happens Next</p>
              <ol className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
                <li>
                  <strong className="text-[var(--text)]">1. Share context</strong> — pick topic,
                  timeline, and write a brief note.
                </li>
                <li>
                  <strong className="text-[var(--text)]">2. Review &amp; send</strong> — compose
                  directly in your email app or keep a local browser draft.
                </li>
                <li>
                  <strong className="text-[var(--text)]">3. Collaborative next steps</strong> — we
                  align on real scope, repository details, and build milestones.
                </li>
              </ol>
            </div>
          </div>

          <ContactForm showScopeControls />
        </div>

        <ContactFAQ items={portfolio.contactFaq} />
      </div>
    </div>
  );
}
