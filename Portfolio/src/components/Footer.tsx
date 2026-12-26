"use client";

import Link from "./IntentLink";
import { useProjectLanguage } from "./ProjectLanguage";
import { ArrowUp, ArrowUpRight, Keyboard, Palette, Sparkles } from "lucide-react";
import { footerExploreNav, footerMoreNav } from "@/data/navigation";
import { portfolio } from "@/data/portfolio";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { ReplyLink } from "./ReplyLink";
import { usePathname } from "next/navigation";
import { InstallApp } from "./InstallApp";

export function Footer() {
  const path = usePathname();
  const [hi] = useProjectLanguage();
  const inBrief = path?.startsWith("/request");
  const year = new Date().getFullYear();
  const { setShortcutsOpen, setAssistantOpen, setThemeStudioOpen } = usePortfolioUI();
  const { scrollTo } = useSmoothScroll();

  return (
    <footer className="no-print mt-20 border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="editorial-container py-14">
        <section className="project-closing" lang={hi ? "hi" : "en"} aria-labelledby="closing-heading">
          <div>
            <p className="section-eyebrow">{hi ? "प्रीतम के साथ काम करें" : "Work with Pritam"}</p>
            <h2 id="closing-heading">
              {hi ? "क्या बनवाना " : "What would you like to "}
              <em>{hi ? "चाहते हैं?" : "build?"}</em>
            </h2>
            <p className="closing-copy">
              {hi ? "अपना आइडिया लिखें या " : "Describe your idea or choose a goal in the "}
              <Link href="/#plan">{hi ? "प्रोजेक्ट प्लानर" : "project planner"}</Link>
              {hi ? " की मदद से शुरुआत करें।" : " to get started."}
            </p>
            <div className="closing-links">
              <a href={`mailto:${portfolio.contact.email}`}>{hi ? "प्रीतम को ईमेल करें" : "Email Pritam"}</a>
              <button type="button" onClick={() => setAssistantOpen(true)}>
                <Sparkles size={15} aria-hidden="true" />
                {hi ? "गाइड से बात करें" : "Talk to Guide"}
              </button>
            </div>
          </div>
          <div className="closing-actions">
            {inBrief ? (
              <a className="closing-main" href="#main-content">
                {hi ? "फ़ॉर्म पर लौटें" : "Back to the form"} <ArrowUp size={18} aria-hidden="true" />
              </a>
            ) : (
              <>
                <Link className="closing-main" href={hi ? "/request/?lang=hi" : "/request/"}>
                  {hi ? "अपना प्रोजेक्ट बताएँ" : "Start a project brief"} <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
                <ReplyLink hi={hi} />
              </>
            )}
          </div>
        </section>

        {/* Multi-column footer */}
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link
              href="/"
              className="inline-block text-xl font-semibold tracking-tight text-[var(--text)]"
            >
              {portfolio.identity.wordmark}
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-[var(--text-secondary)]">
              {portfolio.identity.fullName} — {portfolio.identity.positioning}. I build websites, booking tools and web apps.
            </p>
            <p className="font-mono text-xs text-[var(--text-secondary)]">
              Ask the Guide about Pritam’s projects in English, Hindi or Hinglish.
            </p>
            <InstallApp />
          </div>

          <nav aria-label="Elsewhere">
            <h3 className="section-eyebrow mb-4">Elsewhere</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href={portfolio.contact.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--text-secondary)] transition hover:text-[var(--accent)]"
                >
                  GitHub ↗
                </a>
              </li>
              <li>
                <a
                  href={portfolio.contact.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--text-secondary)] transition hover:text-[var(--accent)]"
                >
                  LinkedIn ↗
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${portfolio.contact.email}`}
                  className="text-[var(--text-secondary)] transition hover:text-[var(--accent)]"
                >
                  {portfolio.contact.email}
                </a>
              </li>
              <li>
                <a
                  href="/feed.xml"
                  className="text-[var(--text-secondary)] transition hover:text-[var(--accent)]"
                >
                  RSS feed
                </a>
              </li>
            </ul>
          </nav>

          <nav aria-label="Pages">
            <h3 className="section-eyebrow mb-4">Pages</h3>
            <ul className="space-y-2.5 text-sm">
              {footerExploreNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[var(--text-secondary)] transition hover:text-[var(--accent)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Work & Bonus">
            <h3 className="section-eyebrow mb-4">Work &amp; Bonus</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/work/"
                  className="text-[var(--text-secondary)] transition hover:text-[var(--accent)]"
                >
                  LearningHub Case Study
                </Link>
              </li>
              {footerMoreNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[var(--text-secondary)] transition hover:text-[var(--accent)]"
                  >
                    {item.label === "Colophon" ? "How this site was made" : item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[var(--border)] pt-6 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>
              © {year} {portfolio.identity.fullName}
            </span>
            <span aria-hidden="true">·</span>
            <Link href="/colophon/" className="transition hover:text-[var(--text)]">
              Built with Next.js, React &amp; TypeScript
            </Link>
            <a href="https://pritam-resume-api.onrender.com/dashboard/" rel="nofollow noreferrer" className="transition hover:text-[var(--text)]">
              Owner dashboard
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setThemeStudioOpen(true)}
              aria-label="Open Theme Studio (Shift+T)"
              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 font-mono text-xs text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Palette className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Theme Studio</span>
            </button>

            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              aria-label="Open keyboard shortcuts help (?)"
              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 font-mono text-xs text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Shortcuts (?)</span>
            </button>

            <button
              type="button"
              onClick={() => scrollTo(0)}
              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 font-mono text-xs text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
