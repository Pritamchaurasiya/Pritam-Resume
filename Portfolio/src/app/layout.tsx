import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { portfolio } from "@/data/portfolio";
import { PortfolioProviders } from "@/components/providers/PortfolioProviders";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CommandPalette } from "@/components/CommandPalette";
import { AIAssistantDrawer } from "@/components/AIAssistantDrawer";
import { KeyboardShortcutsDialog } from "@/components/layout/KeyboardShortcutsDialog";
import { ThemeStudioDialog } from "@/components/layout/ThemeStudioDialog";
import { PageTransition } from "@/components/layout/PageTransition";
import { PerformanceMonitor } from "@/lib/performance";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta-sans",
  display: "swap",
  preload: true,
  fallback: ["system-ui", "-apple-system", "sans-serif"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: true,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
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
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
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
      jobTitle: "Student Web Developer",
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
    <html lang="en" className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}>
      <head>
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
            <CommandPalette />
            <AIAssistantDrawer />
            <KeyboardShortcutsDialog />
            <ThemeStudioDialog />
          </SmoothScrollProvider>
        </PortfolioProviders>
      </body>
    </html>
  );
}
