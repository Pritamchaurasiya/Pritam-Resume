import type { Metadata } from "next";
import { portfolio } from "@/data/portfolio";

export function pageMetadata(
  path: string,
  title: string,
  description: string,
): Metadata {
  const name = portfolio.identity.fullName;
  const shareTitle = path === "/" ? title : title + " | " + name;
  const image = "/images/share.png";
  return {
    title,
    description,
    alternates: {
      canonical: path,
      types: { "application/rss+xml": "/feed.xml" },
    },
    openGraph: {
      type: "website",
      url: path,
      title: shareTitle,
      description,
      siteName: name + " Portfolio",
      locale: "en_IN",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: name + " • Web developer portfolio",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images: [image],
    },
  };
}
