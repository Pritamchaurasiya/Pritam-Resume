"use client";

import { useEffect, useState } from "react";
import { Bookmark, Eye, Heart, MessageSquarePlus, Send } from "lucide-react";
import { apiRequest, useApiBaseUrl } from "@/lib/api";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";

interface ApprovedComment {
  readonly id: number;
  readonly author_name: string;
  readonly author_url: string;
  readonly body: string;
  readonly created_at: string;
}

interface BlogStatsResponse {
  readonly slug: string;
  readonly views_count: number;
  readonly likes_count: number;
  readonly bookmarks_count: number;
  readonly comments: readonly ApprovedComment[];
}

interface ReactResponse {
  readonly slug: string;
  readonly reaction_type: "like" | "bookmark";
  readonly active: boolean;
  readonly likes_count: number;
  readonly bookmarks_count: number;
}

export function BlogEngagement({ slug }: { slug: string }) {
  const apiBase = useApiBaseUrl();
  const { playSound } = usePortfolioUI();

  const [views, setViews] = useState<number | null>(null);
  const [likes, setLikes] = useState(0);
  const [bookmarks, setBookmarks] = useState(0);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [comments, setComments] = useState<readonly ApprovedComment[]>([]);

  const [authorName, setAuthorName] = useState("");
  const [commentBody, setCommentBody] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [commentNotice, setCommentNotice] = useState<string | null>(null);
  const [commentError, setCommentError] = useState<string | null>(null);

  useEffect(() => {
    if (!apiBase) return;
    let active = true;

    void apiRequest<BlogStatsResponse>(`/api/v1/blog/posts/${encodeURIComponent(slug)}/`, {
      timeoutMs: 2500,
    }).then((res) => {
      if (active && res.ok) {
        setViews(res.data.views_count);
        setLikes(res.data.likes_count);
        setBookmarks(res.data.bookmarks_count);
        setComments(res.data.comments ?? []);
      }
    });

    void apiRequest<{ views_count: number }>(
      `/api/v1/blog/posts/${encodeURIComponent(slug)}/view/`,
      { method: "POST", timeoutMs: 2000 },
    ).then((res) => {
      if (active && res.ok && typeof res.data.views_count === "number") {
        setViews(res.data.views_count);
      }
    });

    return () => {
      active = false;
    };
  }, [apiBase, slug]);

  if (!apiBase) return null;

  const toggleReaction = async (reactionType: "like" | "bookmark") => {
    playSound("tick");
    const res = await apiRequest<ReactResponse>(
      `/api/v1/blog/posts/${encodeURIComponent(slug)}/react/`,
      {
        method: "POST",
        body: { reaction_type: reactionType },
        timeoutMs: 2500,
      },
    );
    if (res.ok) {
      playSound("confirm");
      setLikes(res.data.likes_count);
      setBookmarks(res.data.bookmarks_count);
      if (reactionType === "like") setLiked(res.data.active);
      if (reactionType === "bookmark") setBookmarked(res.data.active);
    }
  };

  const submitComment = async (event: React.FormEvent) => {
    event.preventDefault();
    const cleanName = authorName.trim();
    const cleanBody = commentBody.trim();

    if (cleanName.length < 2) {
      setCommentError("Please enter your name (at least 2 characters).");
      return;
    }
    if (cleanBody.length < 4) {
      setCommentError("Please write a comment (at least 4 characters).");
      return;
    }

    setCommentError(null);
    setSubmitting(true);
    const res = await apiRequest<{ message: string }>(
      `/api/v1/blog/posts/${encodeURIComponent(slug)}/comments/`,
      {
        method: "POST",
        body: { author_name: cleanName, body: cleanBody, website },
        timeoutMs: 3000,
      },
    );
    setSubmitting(false);

    if (res.ok) {
      playSound("confirm");
      setCommentNotice(res.data.message);
      setAuthorName("");
      setCommentBody("");
    } else {
      setCommentError(res.error);
    }
  };

  return (
    <section aria-label="Article engagement and comments" className="mt-12 space-y-8 border-t border-[var(--border)] pt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {views !== null && (
            <span className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 font-mono text-xs text-[var(--text-secondary)]">
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{views} views</span>
            </span>
          )}

          <button
            type="button"
            onClick={() => void toggleReaction("like")}
            aria-pressed={liked}
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 py-1.5 font-mono text-xs font-medium transition ${
              liked
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--accent)]"
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${liked ? "fill-current" : ""}`} aria-hidden="true" />
            <span>Like ({likes})</span>
          </button>

          <button
            type="button"
            onClick={() => void toggleReaction("bookmark")}
            aria-pressed={bookmarked}
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 py-1.5 font-mono text-xs font-medium transition ${
              bookmarked
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--accent)]"
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${bookmarked ? "fill-current" : ""}`} aria-hidden="true" />
            <span>Save ({bookmarks})</span>
          </button>
        </div>

        <span className="font-mono text-[11px] text-[var(--text-secondary)]">
          Synced with Django API
        </span>
      </div>

      <div className="editorial-card p-6 space-y-5">
        <div className="flex items-center gap-2">
          <MessageSquarePlus className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <h2 className="text-base font-semibold text-[var(--text)]">
            Discussion ({comments.length})
          </h2>
        </div>

        {comments.length > 0 ? (
          <ul className="space-y-3">
            {comments.map((c) => (
              <li key={c.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-sm text-[var(--text)]">{c.author_name}</strong>
                  <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                    {new Date(c.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">{c.body}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-[var(--text-secondary)]">
            No published comments yet. Share a thought below (moderated before display).
          </p>
        )}

        <form onSubmit={submitComment} noValidate className="space-y-3 border-t border-[var(--border)] pt-4">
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
          <input
            id="comment-author-name"
            name="author_name"
            type="text"
            autoComplete="name"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Your name"
            aria-label="Comment author name"
            maxLength={80}
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none sm:max-w-xs"
          />
          <textarea
            id="comment-body"
            name="body"
            rows={3}
            value={commentBody}
            onChange={(e) => setCommentBody(e.target.value)}
            placeholder="Leave a constructive note or question..."
            aria-label="Comment body"
            maxLength={1000}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-sm text-[var(--text)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
          />
          {commentError && (
            <p role="alert" className="text-xs font-medium text-[var(--accent)]">
              {commentError}
            </p>
          )}
          {commentNotice && (
            <p role="status" className="text-xs text-[var(--text-secondary)]">
              {commentNotice}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white transition hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{submitting ? "Submitting..." : "Post comment"}</span>
          </button>
        </form>
      </div>
    </section>
  );
}
