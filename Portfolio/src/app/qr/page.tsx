import { pageMetadata } from "@/lib/pageMetadata";
import { portfolio } from "@/data/portfolio";
import { generateBreadcrumbSchema } from "@/lib/seo";
import { QrStudio } from "@/components/qr/QrStudio";
import Link from "@/components/IntentLink";
import { ArrowRight } from "lucide-react";

export const metadata = pageMetadata(
  "/qr/",
  "QR Code & Share Studio",
  "Scan or download branded QR codes, a vCard contact QR, a printable business card, and a share poster for Pritam Chaurasiya’s portfolio and résumé.",
);

export default function QrPage() {
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: `${portfolio.siteUrl}/` },
    { name: "QR & Share Studio", url: `${portfolio.siteUrl}/qr/` },
  ]);

  return (
    <div className="py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <div className="editorial-container space-y-10">
        <header className="max-w-3xl border-b border-[var(--border)] pb-8">
          <p className="section-eyebrow">Quick Access &amp; Share</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
            Scan, share, and print.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
            Every QR code below is verified for instant phone camera scanning and styled to match
            Pritam Chaurasiya’s editorial portfolio. Download crisp vector SVG or HD PNG files for
            résumés, visiting cards, social posts, and posters.
          </p>
        </header>

        <QrStudio />

        <div className="no-print editorial-card flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <p className="section-eyebrow">Quick Links</p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Want to inspect the structured online résumé or start a website brief?
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/resume/"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
            >
              <span>Open Résumé</span>
            </Link>
            <Link
              href="/request/"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
            >
              <span>Request a website</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
