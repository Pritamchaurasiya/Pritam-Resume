import { MotionFeatures } from "@/components/motion/MotionFeatures";
import { pageMetadata } from "@/lib/pageMetadata";
import Link from "@/components/IntentLink";
import { ArrowLeft } from "lucide-react";
import { ArcadeHub } from "@/components/games/ArcadeHub";

export const metadata = pageMetadata("/games/", "Games Arcade", "Interactive coding arcade with Pi Rush, Reaction Timer, Memory Match, and Orbit Dodge.");

export default function GamesPage() {
  return (
    <MotionFeatures>
      <div className="py-12 sm:py-16">
        <div className="editorial-container space-y-10">
          <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-8">
            <div className="max-w-2xl">
              <p className="section-eyebrow">Creative Coding Playground</p>
              <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
                Mini-Game Arcade
              </h1>
              <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
                Four lightweight interactive experiments — Pi Rush (60s brain sprint), Reaction Timer, Memory Match, and Orbit Dodge — lazy-loaded separately with local score saving.
              </p>
            </div>
            <Link
              href="/work/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Work</span>
            </Link>
          </header>

          <ArcadeHub />
        </div>
      </div>
    </MotionFeatures>
  );
}
