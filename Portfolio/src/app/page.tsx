import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import { portfolio, getVisibleTestimonials } from "@/data/portfolio";
import { IntroParallaxScene } from "@/components/IntroParallaxScene";
import { HeroSection } from "@/components/HeroSection";
import { ReelShowcase } from "@/components/ReelShowcase";
import { MetricsStrip } from "@/components/MetricsStrip";
import { WorkCarousel } from "@/components/WorkCarousel";
import { ApproachSection } from "@/components/ApproachSection";
import { ContactForm } from "@/components/contact/ContactForm";
import { Reveal } from "@/components/motion/Reveal";
import { TestimonialsGrid } from "@/components/testimonials/TestimonialsGrid";
import { SkillsVisualization } from "@/components/skills/SkillsVisualization";
import { Timeline, defaultTimelineEvents } from "@/components/timeline/Timeline";
import { NewsletterSubscribe } from "@/components/newsletter/NewsletterSubscribe";
import { getAllPosts } from "@/lib/blog";

function checkIntroAssetsPresent(): boolean {
  const introDir = path.join(process.cwd(), "public", "intro");
  return ["sky-bg.webp", "room-wall.webp", "desks-mid.webp", "foreground-props.webp"].every((f) =>
    fs.existsSync(path.join(introDir, f)),
  );
}

export default function HomePage() {
  const hasIntroImages = checkIntroAssetsPresent();
  const visibleTestimonials = getVisibleTestimonials();
  const latestPosts = getAllPosts().slice(0, 2);

  return (
    <div>
      {/* 1. 2.5D Scroll-Driven Intro */}
      <IntroParallaxScene hasIntroImages={hasIntroImages} />

      {/* 2. Hero Section */}
      <HeroSection />

      {/* 3. Launch Film & Project Reels */}
      <ReelShowcase />

      {/* 4. Engineering Proof Strip */}
      <MetricsStrip />

      {/* 5. Draggable Horizontal Project Showcase + Modal */}
      <WorkCarousel projects={portfolio.projects} />

      {/* 6. How a System Gets to Production */}
      <ApproachSection />

      {/* 7. Latest Blog & RSS Preview */}
      <section className="border-b border-[var(--border)] py-16 sm:py-20">
        <div className="editorial-container">
          <Reveal>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="section-eyebrow">Latest from the Blog</p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                  Recent articles &amp; engineering notes
                </h2>
              </div>
              <Link
                href="/blog/"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <span>View all articles</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {latestPosts.length > 0 ? (
              <div className="grid gap-5 md:grid-cols-2">
                {latestPosts.map((post) => (
                  <article key={post.slug} className="editorial-card group p-5">
                    <Link href={`/blog/${post.slug}/`} className="block">
                      <div className="flex flex-wrap gap-1.5">
                        {post.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono text-xs text-[var(--text-secondary)]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <h3 className="mt-3 text-lg font-semibold tracking-tight text-[var(--text)] transition group-hover:text-[var(--accent)]">
                        {post.title}
                      </h3>
                      <p className="mt-2 text-sm text-[var(--text-secondary)] line-clamp-2">
                        {post.description}
                      </p>
                      <div className="mt-3 flex items-center gap-3 border-t border-[var(--border)] pt-3 text-xs text-[var(--text-secondary)]">
                        <span>
                          {new Date(post.date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                        <span>·</span>
                        <span>{post.readingTime}</span>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            ) : (
              <div className="editorial-card flex flex-col items-center justify-center p-12 text-center">
                <BookOpen className="h-12 w-12 text-[var(--text-secondary)]" aria-hidden="true" />
                <p className="mt-4 text-sm text-[var(--text-secondary)]">
                  Blog articles coming soon. Check back for updates.
                </p>
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* 8. Skills & Focus */}
      <section className="border-b border-[var(--border)] bg-[var(--surface)] py-16 sm:py-20">
        <div className="editorial-container">
          <Reveal>
            <div className="mb-8">
              <p className="section-eyebrow">Skills &amp; Technologies</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                Technical stack &amp; focus areas
              </h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Organized by project stack and active learning areas — without arbitrary percentage ratings.
              </p>
            </div>
            <SkillsVisualization skills={portfolio.resume.skills} />
          </Reveal>
        </div>
      </section>

      {/* 9. Learning Journey */}
      <section className="border-b border-[var(--border)] py-16 sm:py-20">
        <div className="editorial-container">
          <Reveal>
            <div className="mb-12 text-center">
              <p className="section-eyebrow">My Journey</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                Learning path &amp; milestones
              </h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Key projects, learning experiences, and development milestones.
              </p>
            </div>
            <Timeline events={defaultTimelineEvents} />
          </Reveal>
        </div>
      </section>

      {/* 10. Verified Testimonials (Hidden when none visible) */}
      {visibleTestimonials.length > 0 && (
        <section className="border-b border-[var(--border)] bg-[var(--surface)] py-16 sm:py-20">
          <div className="editorial-container">
            <Reveal>
              <div className="mb-8">
                <p className="section-eyebrow">Testimonials</p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                  What others say
                </h2>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  Recommendations and feedback from collaborators and peers.
                </p>
              </div>
              <TestimonialsGrid testimonials={visibleTestimonials} />
            </Reveal>
          </div>
        </section>
      )}

      {/* 11. Writing Updates */}
      <section className="border-b border-[var(--border)] py-16 sm:py-20">
        <div className="editorial-container">
          <Reveal>
            <div className="mx-auto max-w-2xl">
              <NewsletterSubscribe />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 12. Direct Contact Section */}
      <section id="contact" className="py-16 sm:py-20">
        <div className="editorial-container">
          <Reveal>
            <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
              <div className="min-w-0">
                <p className="section-eyebrow">Contact</p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                  {portfolio.contact.headline}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {portfolio.contact.subtext}
                </p>
                <div className="mt-6 space-y-2 text-sm">
                  <p className="break-all">
                    <span className="font-mono text-xs text-[var(--text-secondary)]">EMAIL: </span>
                    <a
                      href={`mailto:${portfolio.contact.email}`}
                      className="font-medium text-[var(--accent)] hover:underline"
                    >
                      {portfolio.contact.email}
                    </a>
                  </p>
                  <p>
                    <span className="font-mono text-xs text-[var(--text-secondary)]">GITHUB: </span>
                    <a
                      href={portfolio.contact.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--text)] hover:text-[var(--accent)]"
                    >
                      <span>{portfolio.contact.githubHandle}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </p>
                  <p className="break-all">
                    <span className="font-mono text-xs text-[var(--text-secondary)]">
                      LINKEDIN:{" "}
                    </span>
                    <a
                      href={portfolio.contact.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 break-all text-[var(--text)] hover:text-[var(--accent)]"
                    >
                      <span className="break-all">{portfolio.contact.linkedinLabel}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </p>
                </div>
              </div>

              <div className="min-w-0">
                <ContactForm />
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
