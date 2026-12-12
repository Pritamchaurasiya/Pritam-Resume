import type { MetadataRoute } from "next";
import { portfolio } from "@/data/portfolio";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/internal/", "/private/", "/api/"],
      },
    ],
    sitemap: `${portfolio.siteUrl}/sitemap.xml`,
    host: portfolio.siteUrl,
  };
}
