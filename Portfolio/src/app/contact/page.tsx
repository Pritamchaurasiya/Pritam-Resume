import { pageMetadata } from "@/lib/pageMetadata";
import Link from "@/components/IntentLink";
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
                  <strong>1. Pick a channel.</strong> Ask for a WhatsApp reply or send a detailed website brief.
                </li>
                <li>
                  <strong>2. Describe the project.</strong> Share what your visitors need to do and your budget if you have one.
                </li>
                <li>
                  <strong>3. Keep your reference.</strong> After submission, I’ll review the details and reply using your chosen contact method.
                </li>
              </ol>
            </div>

            <div className="editorial-card flex flex-wrap items-center gap-4 p-5">
              <div className="inline-flex shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-white p-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/qr/pritam-qr-vcard.svg"
                  alt="vCard QR code to save Pritam Chaurasiya contact details"
                  width={84}
                  height={84}
                  loading="lazy"
                  className="h-[84px] w-[84px]"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="section-eyebrow">Save Contact QR</p>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  Scan to add Pritam straight to phone contacts (vCard 3.0), or explore all branded QR designs.
                </p>
                <Link
                  href="/qr/"
                  className="inline-flex items-center gap-1 pt-1 font-mono text-xs font-medium text-[var(--accent)] hover:underline"
                >
                  <span>Open QR &amp; Share Studio</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          <ContactForm showScopeControls />
        </div>

        <ContactFAQ items={portfolio.contactFaq} />
      </div>
    </div>
  );
}
