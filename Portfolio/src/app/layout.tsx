import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { portfolio } from "@/data/portfolio";
import { PortfolioProviders } from "@/components/providers/PortfolioProviders";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { OptionalTools } from "@/components/layout/OptionalTools";
import { PageTransition } from "@/components/layout/PageTransition";
import { CardSpotlight } from "@/components/layout/CardSpotlight";
import { MagneticActions } from "@/components/layout/MagneticActions";
import { PerformanceMonitor } from "@/lib/performance";
import { THEME_BOOTSTRAP_SCRIPT } from "@/lib/themeBootstrap";

const plusJakartaSans = localFont({
  src: "../../node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--font-jakarta-sans",
  display: "swap",
  preload: true,
  fallback: ["system-ui", "-apple-system", "sans-serif"],
});

const handwriting = localFont({
  src: "../../node_modules/@fontsource/dancing-script/files/dancing-script-latin-600-normal.woff2",
  weight: "600",
  variable: "--handwriting",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});

export const viewport: Viewport = {
  themeColor: "#FAF9F6",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "auto",
};

export const metadata: Metadata = {
  metadataBase: new URL(portfolio.siteUrl),
  title: {
    default: `${portfolio.identity.fullName} — ${portfolio.identity.positioning}`,
    template: `%s | ${portfolio.identity.fullName}`,
  },
  applicationName: "Pritam Portfolio",
  authors: [{ name: portfolio.identity.fullName, url: portfolio.siteUrl }],
  icons: { apple: [{ url: "/app-180.png", sizes: "180x180" }] },
  manifest: "/app.webmanifest",
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION?.split(",")
      .map((value) => value.trim().replace(/^google-site-verification=/, ""))
      .filter(Boolean),
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: portfolio.identity.wordmark,
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      name: portfolio.identity.fullName,
      url: portfolio.siteUrl,
      email: `mailto:${portfolio.contact.email}`,
      image: portfolio.siteUrl + portfolio.identity.portraitSrc,
      jobTitle: portfolio.identity.positioning,
      sameAs: [portfolio.contact.githubUrl, portfolio.contact.linkedinUrl],
      description: portfolio.identity.aboutSupporting,
    },
    {
      "@type": "WebSite",
      name: `${portfolio.identity.fullName} Portfolio`,
      url: portfolio.siteUrl,
      description: portfolio.identity.heroHeadline,
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${plusJakartaSans.variable} ${handwriting.variable}`}>
      <head>
        {/* Applies the saved theme before first paint */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }} />
        {/* Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <PortfolioProviders>
          <SmoothScrollProvider>
            <PerformanceMonitor />
            <a
              href="#main-content"
              className="no-print sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[var(--dark-surface)] focus:px-4 focus:py-2 focus:text-sm focus:text-[var(--dark-text)]"
            >
              Skip to main content
            </a>
            <Navbar />
            <main id="main-content" className="flex-1">
              <PageTransition>{children}</PageTransition>
            </main>
            <Footer />
            <OptionalTools />
            <CardSpotlight />
            <MagneticActions />
          </SmoothScrollProvider>
        </PortfolioProviders>
      </body>
    </html>
  );
}
