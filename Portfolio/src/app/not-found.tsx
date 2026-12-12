import Link from "next/link";

export default function NotFound() {
  return (
    <section className="editorial-container min-h-[70vh] flex flex-col items-center justify-center gap-4 text-center p-6">
      <div className="editorial-card p-8 md:p-12 max-w-sm w-full">
        <p className="section-eyebrow">Not Found</p>
        <h1 className="mt-2 text-6xl font-semibold tracking-tight text-[var(--text)] sm:text-[6rem]">
          404
        </h1>
        <p className="mt-4 text-base font-medium text-[var(--text)]">Page not found</p>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          The page you&rsquo;re looking for doesn&rsquo;t exist or has moved.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)] focus-visible:outline-[2px] focus-visible:outline-offset-3 focus-visible:outline-[var(--focus-ring)]"
          >
            Back to Home
          </Link>
          <Link
            href="/work/"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-6 py-3 text-sm font-medium text-[var(--text)] transition hover:border-[var(--text)] hover:text-[var(--text)] focus-visible:outline-[2px] focus-visible:outline-offset-3 focus-visible:outline-[var(--focus-ring)]"
          >
            View Work
          </Link>
        </div>
      </div>
    </section>
  );
}
