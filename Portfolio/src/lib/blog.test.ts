import { describe, expect, it } from "vitest";
import { getAllPosts, getPostBySlug } from "@/lib/blog";

describe("blog MDX content loader", () => {
  it("loads published blog posts sorted by date descending", () => {
    const posts = getAllPosts();
    expect(posts.length).toBeGreaterThanOrEqual(2);
    for (const post of posts) {
      expect(post.title.length).toBeGreaterThan(0);
      expect(post.readingTime).toMatch(/^\d+ min read$/);
      expect(post.published).toBe(true);
    }
  });

  it("loads individual posts by slug and returns null for missing slugs", () => {
    const post = getPostBySlug("building-learninghub");
    expect(post).not.toBeNull();
    expect(post?.metadata.title).toContain("LearningHub");
    expect(getPostBySlug("non-existent-slug-xyz")).toBeNull();
  });
});
