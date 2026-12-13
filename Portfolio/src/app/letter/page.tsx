import { pageMetadata } from "@/lib/pageMetadata";
import Image from "next/image";
import Link from "@/components/IntentLink";
import { ArrowRight } from "lucide-react";
import { portfolio } from "@/data/portfolio";

export const metadata = pageMetadata("/letter/", "Letter", "How Pritam Chaurasiya works with you to turn a real business problem into a working website.");

export default function LetterPage() {
  const { letter, identity } = portfolio;

  return (
    <div className="py-12 sm:py-16">
      <div className="editorial-container space-y-12">
        <header className="max-w-3xl border-b border-[var(--border)] pb-8">
          <p className="section-eyebrow">{letter.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
            {letter.headline}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
            {letter.subtext}
          </p>
        </header>

        <article
          aria-label="Personal letter"
          className="editorial-card mx-auto max-w-4xl border-[var(--border)] p-6 sm:p-10 md:p-12"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-6">
            <div className="flex items-center gap-4">
              <Image
                src={process.env.NODE_ENV === "production" ? "/images/avatar.webp" : identity.portraitSrc}
                alt={identity.portraitAlt}
                width={64}
                height={64}
                loading="eager"
                className="h-14 w-14 rounded-full border-2 border-[var(--accent)] object-cover object-[50%_18%] sm:h-16 sm:w-16"
              />
              <div>
                <p className="text-base font-semibold text-[var(--text)]">{letter.signature}</p>
                <p className="font-mono text-xs text-[var(--text-secondary)]">
                  {letter.signatureRole}
                </p>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[var(--accent)] bg-[var(--accent-soft)] font-serif text-xl font-bold text-[var(--accent)]"
            >
              P
            </div>
          </div>

          <h2 className="mt-8 text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
            {letter.salutation}
          </h2>

          <div className="mt-6 space-y-5 text-base leading-relaxed text-[var(--text)] sm:text-[17px]">
            {letter.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-10 border-t border-[var(--border)] pt-6">
            <p className="text-lg font-semibold text-[var(--text)]">{letter.signoff}</p>
            <p className="mt-1 text-sm font-medium text-[var(--text)]">
              <span className="letter-signature">{letter.signature}</span>
              <span className="text-[var(--text-secondary)]">{letter.signatureRole}</span>
            </p>
          </div>
        </article>

        <section aria-label="Three principles in the letter" className="space-y-6">
          <div>
            <p className="section-eyebrow">Principles</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">
              Three principles behind the letter
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {letter.principles.map((item) => (
              <article key={item.number} className="editorial-card p-6">
                <span className="font-mono text-2xl font-semibold text-[var(--accent)]">
                  {item.number}
                </span>
                <h3 className="mt-3 text-base font-semibold text-[var(--text)]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.detail}
                </p>
              </article>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/contact/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
            >
              <span>Write back</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/work/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--text)]"
            >
              <span>See the work</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
