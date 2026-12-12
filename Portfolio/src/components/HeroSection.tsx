"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, FileText, Sparkles } from "lucide-react";
import { portfolio, getFeaturedProject } from "@/data/portfolio";
import { useOptionalPortfolioUI, usePortfolioUI } from "@/components/providers/PortfolioProviders";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";

const HERO_EASE = [0.22, 1, 0.36, 1] as const;

export function HeroSection() {
  const featured = getFeaturedProject();
  const { setAssistantOpen, playSound } = usePortfolioUI();
  const ui = useOptionalPortfolioUI();
  const reduceMotion = ui?.preferences?.reduceMotion ?? false;
  const { scrollTo } = useSmoothScroll();

  return (
    <section
      id="hero"
      className="border-b border-[var(--border)] py-16 sm:py-24 lg:py-28"
    >
      <div className="editorial-container grid items-center gap-12 lg:grid-cols-[1.25fr_0.75fr]">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0.01, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: HERO_EASE }}
        >
          <p className="section-eyebrow">
            {portfolio.identity.fullName} · {portfolio.identity.positioning}
          </p>

          <h1 className="mt-4 text-4xl leading-[1.03] font-semibold tracking-[-0.03em] text-[var(--text)] sm:text-5xl lg:text-6xl">
            {portfolio.identity.heroHeadline}
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--text-secondary)] sm:text-xl">
            {portfolio.identity.heroSupporting}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              whileHover={reduceMotion ? undefined : { y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              onClick={() => {
                playSound("tick");
                scrollTo("#work", { offset: -64 });
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
            >
              <span>See the work</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </motion.button>

            <motion.button
              type="button"
              whileHover={reduceMotion ? undefined : { y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              onClick={() => setAssistantOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-3 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
            >
              <Sparkles className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Talk to Guide</span>
            </motion.button>

            <motion.div
              whileHover={reduceMotion ? undefined : { y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
            >
              <Link
                href="/resume/"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-3 text-sm font-medium text-[var(--text)] transition hover:border-[var(--text)]"
              >
                <FileText className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
                <span>Résumé</span>
              </Link>
            </motion.div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-[var(--text-secondary)]">
            <a
              href={portfolio.contact.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-[var(--accent)]"
            >
              GitHub ↗
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={portfolio.contact.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-[var(--accent)]"
            >
              LinkedIn ↗
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={`mailto:${portfolio.contact.email}`}
              className="transition hover:text-[var(--accent)]"
            >
              {portfolio.contact.email}
            </a>
          </div>
        </motion.div>

        <motion.aside
          initial={reduceMotion ? false : { opacity: 0.01, y: 20, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.56, delay: 0.08, ease: HERO_EASE }}
          className="editorial-card group p-5 transition-all duration-300 hover:border-[var(--accent)]/45 sm:p-6"
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]">
            <Image
              src={portfolio.identity.portraitSrc}
              alt={portfolio.identity.portraitAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 420px"
              className="object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]"
            />
          </div>

          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="section-eyebrow">Profile Spec</p>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--accent)]">
                <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                </span>
                <span>Open to learn &amp; build</span>
              </span>
            </div>

            <div>
              <p className="text-lg font-semibold text-[var(--text)]">
                {portfolio.identity.fullName}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {portfolio.identity.positioning}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-3 border-t border-[var(--border)] pt-3 text-xs">
              <div>
                <dt className="font-mono text-[10px] tracking-wider text-[var(--text-secondary)] uppercase">
                  Featured
                </dt>
                <dd className="mt-0.5 font-medium text-[var(--text)]">{featured.title}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-wider text-[var(--text-secondary)] uppercase">
                  Focus
                </dt>
                <dd className="mt-0.5 font-medium text-[var(--text)]">Full-Stack &amp; Web</dd>
              </div>
            </dl>
          </div>
        </motion.aside>
      </div>
    </section>
  );
}
