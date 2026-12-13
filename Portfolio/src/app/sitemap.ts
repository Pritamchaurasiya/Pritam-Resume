import type { MetadataRoute } from "next";
import { portfolio } from "@/data/portfolio";
import { getAllPosts } from "@/lib/blog";

export const dynamic = "force-static";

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
    "/contact/",
    "/request/",
    "/colophon/",
    "/games/",
  ];
  const postRoutes = getAllPosts().map((post) => `/blog/${post.slug}/`);
  const lastModified = new Date("2026-11-30");
  return [...routes, ...postRoutes].map((route) => ({
    url: `${portfolio.siteUrl}${route}`,
    lastModified,
    changeFrequency: route === "/" || route === "/work/" || route === "/blog/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : 0.8,
  }));
}
