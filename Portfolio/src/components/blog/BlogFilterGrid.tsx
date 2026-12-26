"use client";

import Image from "next/image";
import { useHydrated } from "../useHydrated";
import Link from "@/components/IntentLink";
import { useMemo, useState } from "react";
import * as m from "motion/react-m";
import { ArrowRight, Calendar, Clock, Search, X } from "lucide-react";
import { useMotionPreference } from "@/components/motion/useMotionPreference";
import type { BlogPost } from "@/types/blog";

export function BlogFilterGrid({ posts }: { posts: readonly BlogPost[] }) {
  const ready = useHydrated();
  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string>("All");
  const reduceMotion = useMotionPreference();

  const allTags = useMemo(() => {
    const set = new Set<string>();
    for (const p of posts) {
      for (const t of p.tags) set.add(t);
    }
    return ["All", ...Array.from(set)];
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const tagOk = selectedTag === "All" || post.tags.includes(selectedTag);
      if (!tagOk) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.description.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [posts, query, selectedTag]);

  const hasActiveFilter = query.trim().length > 0 || selectedTag !== "All";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
            aria-hidden="true"
          />
          <input
            id="blog-search"
            name="q"
            type="search"
            disabled={!ready}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles or topics..."
            aria-label="Search blog articles"
            className="h-11 w-full rounded-full border border-[var(--border)] bg-[var(--surface)] pr-9 pl-10 text-sm text-[var(--text)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-1.5 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-secondary)] hover:text-[var(--text)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter articles by tag">
          {allTags.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                role="tab"
                disabled={!ready}
                aria-selected={active}
                onClick={() => setSelectedTag(tag)}
                className={`relative inline-flex min-h-[44px] items-center justify-center rounded-full px-3 py-1.5 font-mono text-xs transition sm:min-h-0 ${
                  active
                    ? "font-medium text-white"
                    : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text)]"
                }`}
              >
                {active && (
                  <m.span
                    layoutId={reduceMotion ? undefined : "blog-tag-pill"}
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 420, damping: 34 }
                    }
                    className="absolute inset-0 rounded-full bg-[var(--accent)]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{tag}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <p aria-live="polite" className="font-mono">
          Showing {filtered.length} of {posts.length}{" "}
          {posts.length === 1 ? "article" : "articles"}
          {selectedTag !== "All" ? ` · ${selectedTag}` : ""}
        </p>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedTag("All");
            }}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono text-xs text-[var(--text)] transition hover:border-[var(--accent)] sm:min-h-0"
          >
            <X className="h-3 w-3" aria-hidden="true" />
            <span>Clear filters</span>
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="editorial-card p-8 text-center">
          <p className="text-sm text-[var(--text-secondary)]">
            No articles matched &ldquo;{query}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedTag("All");
            }}
            className="mt-3 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-1.5 font-mono text-xs text-[var(--text)] hover:border-[var(--accent)]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((post, index) => (
            <article
              key={post.slug}
              className="editorial-card group overflow-hidden transition-all hover:border-[var(--accent)]"
            >
              <Link href={`/blog/${post.slug}/`} className="block p-6">
                {post.coverImage && (
                  <div className="mb-4 overflow-hidden rounded-lg border border-[var(--border)]">
                    <Image
                      src={post.coverImage}
                      alt={post.title}
                      width={1200}
                      height={720}
                      loading={index === 0 ? "eager" : undefined}
                      className="h-48 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                )}

                <div className="flex flex-wrap gap-2 text-xs">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 font-mono text-[var(--text-secondary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <h2 className="mt-4 text-xl font-semibold tracking-tight text-[var(--text)] transition-colors group-hover:text-[var(--accent)]">
                  {post.title}
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {post.description}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-4">
                  <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <time dateTime={post.date}>
                        {new Date(post.date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </time>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{post.readingTime}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-sm font-medium text-[var(--accent)] transition-transform group-hover:translate-x-1">
                    <span>Read article</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
