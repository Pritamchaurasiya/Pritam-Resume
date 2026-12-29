import type { PortfolioConfig } from "@/types/portfolio";

function normalizeBase(siteUrl: string): string {
  return siteUrl.replace(/\/$/, "");
}

export function generatePersonSchema(portfolio: PortfolioConfig) {
  const base = normalizeBase(portfolio.siteUrl);
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${base}/#person`,
    name: portfolio.identity.fullName,
    alternateName: portfolio.identity.wordmark.replace(/\.$/, ""),
    url: `${base}/`,
    email: `mailto:${portfolio.contact.email}`,
    image: `${base}${portfolio.identity.portraitSrc}`,
    jobTitle: portfolio.identity.positioning,
    description: portfolio.identity.aboutSupporting,
    sameAs: [portfolio.contact.githubUrl, portfolio.contact.linkedinUrl],
    knowsLanguage: ["en", "hi"],
    alumniOf: portfolio.education.confirmed
      ? {
          "@type": "EducationalOrganization",
          name: portfolio.education.entries[0]?.institution,
        }
      : undefined,
    knowsAbout: portfolio.identity.interests,
  };
}

export function generateWebSiteSchema(portfolio: PortfolioConfig) {
  const base = normalizeBase(portfolio.siteUrl);
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${base}/#website`,
    name: `${portfolio.identity.fullName} Portfolio`,
    url: `${base}/`,
    description: portfolio.identity.heroHeadline,
    inLanguage: "en",
    author: { "@id": `${base}/#person` },
    publisher: { "@id": `${base}/#person` },
  };
}

/**
 * Connected site-wide Schema.org @graph using only verified portfolio facts
 * and stable @id references so entities stay linked across pages.
 */
export function generateSiteGraphSchema(portfolio: PortfolioConfig) {
  const base = normalizeBase(portfolio.siteUrl);
  const person = { ...generatePersonSchema(portfolio) };
  const website = { ...generateWebSiteSchema(portfolio) };
  delete (person as { "@context"?: string })["@context"];
  delete (website as { "@context"?: string })["@context"];
  return {
    "@context": "https://schema.org",
    "@graph": [
      person,
      website,
      {
        "@type": "ProfilePage",
        "@id": `${base}/#profilepage`,
        url: `${base}/`,
        name: `${portfolio.identity.fullName} — ${portfolio.identity.positioning}`,
        isPartOf: { "@id": `${base}/#website` },
        mainEntity: { "@id": `${base}/#person` },
      },
    ],
  };
}

export function generateBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function generateProjectSchema(
  project: {
    title: string;
    description: string;
    technologies: string[];
    liveUrl?: string;
    githubUrl?: string;
    image?: string;
  },
  siteUrl: string
) {
  const base = normalizeBase(siteUrl);
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.title,
    description: project.description,
    applicationCategory: "WebApplication",
    operatingSystem: "Web",
    author: { "@id": `${base}/#person` },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    screenshot: project.image ? `${base}${project.image}` : undefined,
    url: project.liveUrl,
    codeRepository: project.githubUrl,
    programmingLanguage: project.technologies,
  };
}

export function generateArticleSchema(article: {
  title: string;
  description: string;
  author: string;
  datePublished: string;
  dateModified?: string;
  image?: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.description,
    author: {
      "@type": "Person",
      name: article.author,
    },
    datePublished: article.datePublished,
    dateModified: article.dateModified || article.datePublished,
    image: article.image,
    url: article.url,
    mainEntityOfPage: article.url,
  };
}

export function generateOrganizationSchema(portfolio: PortfolioConfig) {
  const base = normalizeBase(portfolio.siteUrl);
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${base}/about/`,
    isPartOf: { "@id": `${base}/#website` },
    mainEntity: {
      "@id": `${base}/#person`,
    },
  };
}
