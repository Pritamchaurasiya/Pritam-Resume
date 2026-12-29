import type { MetadataRoute } from "next";
import { portfolio } from "@/data/portfolio";
import { getAllPosts } from "@/lib/blog";

export const dynamic = "force-static";

const HIGH_PRIORITY = new Set(["/work/", "/resume/", "/qr/", "/request/", "/contact/"]);
const WEEKLY_ROUTES = new Set(["/", "/work/", "/blog/", "/now/"]);

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "/",
    "/work/",
    "/letter/",
    "/now/",
    "/notes/",
    "/blog/",
    "/playground/",
    "/uses/",
    "/about/",
    "/approach/",
    "/resume/",
    "/qr/",
    "/contact/",
    "/request/",
    "/colophon/",
    "/games/",
  ];
  const base = portfolio.siteUrl.replace(/\/$/, "");
  const staticEntries: MetadataRoute.Sitemap = routes.map((route) => ({
    url: `${base}${route}`,
    changeFrequency: WEEKLY_ROUTES.has(route) ? "weekly" : "monthly",
    priority: route === "/" ? 1 : HIGH_PRIORITY.has(route) ? 0.9 : 0.8,
  }));
  const postEntries: MetadataRoute.Sitemap = getAllPosts().map((post) => ({
    url: `${base}/blog/${post.slug}/`,
    lastModified: post.date ? new Date(post.date) : undefined,
    changeFrequency: "monthly",
    priority: 0.8,
  }));
  return [...staticEntries, ...postEntries];
}
