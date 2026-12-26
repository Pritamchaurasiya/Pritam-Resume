import { MotionFeatures } from "@/components/motion/MotionFeatures";
import { pageMetadata } from "@/lib/pageMetadata";
import { BookOpen, Rss } from "lucide-react";
import { getAllPosts } from "@/lib/blog";
import { Reveal } from "@/components/motion/Reveal";
import { BlogFilterGrid } from "@/components/blog/BlogFilterGrid";

export const metadata = pageMetadata("/blog/", "Blog & Articles", "Thoughts on software development, web technologies, and lessons learned from building real projects.");

export default function BlogPage() {
  const posts = getAllPosts();

  return (
    <MotionFeatures>
      <div className="py-16 sm:py-20">
        <div className="editorial-container">
          <Reveal>
            <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="section-eyebrow">Blog &amp; Articles</p>
                <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
                  Thoughts on building software
                </h1>
                <p className="mt-4 max-w-2xl text-base text-[var(--text-secondary)]">
                  Insights from my learning journey, project experiences, and
                  explorations in web development and software engineering.
                </p>
              </div>
              <a
                href="/feed.xml"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-mono text-xs text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Rss className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>RSS Feed</span>
              </a>
            </div>

            {posts.length === 0 ? (
              <div className="editorial-card flex flex-col items-center justify-center p-12 text-center">
                <BookOpen
                  className="h-12 w-12 text-[var(--text-secondary)]"
                  aria-hidden="true"
                />
                <h2 className="mt-4 text-xl font-semibold text-[var(--text)]">
                  No articles yet
                </h2>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  Check back soon for new content about web development and
                  software engineering.
                </p>
              </div>
            ) : (
              <BlogFilterGrid posts={posts} />
            )}

            {posts.length > 0 && (
              <div className="mt-12 text-center">
                <p className="text-sm text-[var(--text-secondary)]">
                  More articles coming soon. Follow me on{" "}
                  <a
                    href="https://github.com/Pritamchaurasiya"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[var(--accent)] hover:underline"
                  >
                    GitHub
                  </a>{" "}
                  to stay updated.
                </p>
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </MotionFeatures>
  );
}
