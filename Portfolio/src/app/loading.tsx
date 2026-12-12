export default function GlobalLoading() {
  return (
    <div className="editorial-container flex min-h-[70vh] flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="inline-block animate-spin motion-reduce:animate-none" aria-hidden="true">
        <svg
          className="h-10 w-10 text-[var(--accent)]"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="var(--border)"
            strokeWidth="2"
          />
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="42 56.55"
          />
        </svg>
      </div>
      <p className="font-mono text-xs uppercase tracking-widest text-[var(--text-secondary)]">
        Loading…
      </p>
    </div>
  );
}
