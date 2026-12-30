import type { PortfolioConfig } from "@/types/portfolio";

export function generatePersonSchema(portfolio: PortfolioConfig) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: portfolio.identity.fullName,
    url: portfolio.siteUrl,
    email: `mailto:${portfolio.contact.email}`,
    image: `${portfolio.siteUrl}${portfolio.identity.portraitSrc}`,
    jobTitle: portfolio.identity.positioning,
    description: portfolio.identity.aboutSupporting,
    sameAs: [portfolio.contact.githubUrl, portfolio.contact.linkedinUrl],
    alumniOf: portfolio.education.confirmed && portfolio.education.entries[0]?.institution
      ? {
          "@type": "EducationalOrganization",
          name: portfolio.education.entries[0]?.institution,
        }
      : undefined,
    knowsAbout: portfolio.identity.interests,
  };
}

export function generateWebSiteSchema(portfolio: PortfolioConfig) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: `${portfolio.identity.fullName} Portfolio`,
    url: portfolio.siteUrl,
    description: portfolio.identity.heroHeadline,
    author: {
      "@type": "Person",
      name: portfolio.identity.fullName,
    },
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
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.title,
    description: project.description,
    applicationCategory: "WebApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    screenshot: project.image ? `${siteUrl}${project.image}` : undefined,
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
  };
}

export function generateOrganizationSchema(portfolio: PortfolioConfig) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: portfolio.identity.fullName,
      url: portfolio.siteUrl,
      image: `${portfolio.siteUrl}${portfolio.identity.portraitSrc}`,
      sameAs: [portfolio.contact.githubUrl, portfolio.contact.linkedinUrl],
    },
  };
}
