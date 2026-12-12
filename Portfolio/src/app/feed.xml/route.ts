import { getAllPosts } from "@/lib/blog";
import { portfolio } from "@/data/portfolio";

export const dynamic = "force-static";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/**
 * Generates a static RSS 2.0 XML feed for published portfolio articles.
 */
export function GET() {
  const baseUrl = portfolio.siteUrl.replace(/\/$/, "");
  const posts = getAllPosts();

  const itemsXml = posts
    .map((post) => {
      const url = `${baseUrl}/blog/${post.slug}/`;
      const pubDate = new Date(post.date).toUTCString();
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${escapeXml(pubDate)}</pubDate>
      <description>${escapeXml(post.description)}</description>
    </item>`;
    })
    .join("\n");

  const rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`${portfolio.identity.fullName} — Articles & Engineering Notes`)}</title>
    <link>${escapeXml(`${baseUrl}/blog/`)}</link>
    <description>${escapeXml(portfolio.identity.aboutSupporting)}</description>
    <language>en-us</language>
    <atom:link href="${escapeXml(`${baseUrl}/feed.xml`)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;

  return new Response(rss, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
