"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertCircle, ArrowUpRight, Mail } from "lucide-react";
import { portfolio } from "@/data/portfolio";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";
import { apiRequest, type NewsletterResponse, useApiBaseUrl } from "@/lib/api";

export function NewsletterSubscribe() {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const { playSound } = usePortfolioUI();
  const apiBase = useApiBaseUrl();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      setNotice(null);
      return;
    }

    setError(null);

    if (apiBase) {
      setSubmitting(true);
      const res = await apiRequest<NewsletterResponse>("/api/v1/newsletter/subscribe/", {
        method: "POST",
        body: { email: cleanEmail, source: "portfolio-footer", website },
      });
      setSubmitting(false);
      if (res.ok) {
        playSound("confirm");
        setNotice(res.data.message);
        setEmail("");
        return;
      }
    }

    playSound("confirm");
    const subject = encodeURIComponent("Portfolio Updates Request");
    const body = encodeURIComponent(
      `Hi Pritam,\n\nPlease share major project or blog updates to ${cleanEmail}.\n`,
    );
    setNotice(
      `Opening your email client to send an updates request to ${portfolio.contact.email}. No silent background list is stored.`,
    );
    window.location.href = `mailto:${portfolio.contact.email}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="editorial-card p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent-soft)]">
            <Mail className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-[var(--text)]">
              Follow Project &amp; Writing Updates
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Static portfolio — request email updates via your mail client or follow on GitHub and the Blog.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5">
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your.email@example.com"
            className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
            aria-label="Your email address"
          />
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-[var(--accent)] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            {submitting ? "Subscribing..." : apiBase ? "Subscribe" : "Request Updates ↗"}
          </button>
        </div>

        {error && (
          <div role="alert" className="mt-3 flex items-start gap-2 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-3 text-xs text-[var(--text)]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <p>{error}</p>
          </div>
        )}

        {notice && (
          <p role="status" className="mt-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 text-xs text-[var(--text-secondary)]">
            {notice}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
          <Link href="/blog/" className="font-medium text-[var(--accent)] hover:underline">
            Read Blog Articles
          </Link>
          <span>·</span>
          <a href="/feed.xml" className="font-medium text-[var(--text)] hover:text-[var(--accent)]">
            RSS Feed
          </a>
          <span>·</span>
          <a
            href={portfolio.contact.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[var(--text)] hover:text-[var(--accent)]"
          >
            <span>Follow on GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </form>
    </div>
  );
}
