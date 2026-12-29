"use client";

import { useState } from "react";
import * as m from "motion/react-m";
import { Check, Contact, Copy, Download, FileCode2, FileJson, Printer, QrCode } from "lucide-react";
import Link from "@/components/IntentLink";
import { portfolio } from "@/data/portfolio";
import { buildMarkdownResume, buildPlainTextResume, buildVCard } from "@/lib/resumeExport";
import { useOptionalPortfolioUI, usePortfolioUI } from "@/components/providers/PortfolioProviders";
import { getJsonResumeUrl, getResumePdfUrl, useApiBaseUrl } from "@/lib/api";
import { trackInteraction } from "@/lib/analytics";

export function ResumeActions() {
  const { playSound } = usePortfolioUI();
  const ui = useOptionalPortfolioUI();
  const reduceMotion = ui?.preferences?.reduceMotion ?? false;
  const apiBase = useApiBaseUrl();
  const [manual, setManual] = useState("");
  const [copiedText, setCopiedText] = useState(false);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);

  const resolvedPdfUrl = portfolio.resume.pdfUrl ?? process.env.NEXT_PUBLIC_RESUME_PDF ?? (apiBase ? getResumePdfUrl(true) : null);

  const handlePrint = () => {
    playSound("tick");
    window.print();
  };

  const copy = async (content: string, mark: (copied: boolean) => void) => {
    setManual("");
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      // Embedded browsers may disable clipboard access. Keep the CV selectable.
      mark(false);
      setManual(content);
      return;
    }
    playSound("confirm");
    mark(true);
    window.setTimeout(() => mark(false), 2400);
  };

  const save = (content: string, type: string, filename: string) => {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    // Some mobile browsers read the blob after the click returns.
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    playSound("confirm");
  };

  const extra =
    "inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 sm:px-4 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)]";

  return (
    <div className="no-print grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-2.5">
      <m.button
        type="button"
        whileHover={reduceMotion ? undefined : { y: -1 }}
        whileTap={reduceMotion ? undefined : { scale: 0.97 }}
        onClick={handlePrint}
        className="col-span-2 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
      >
        <Printer className="h-4 w-4" aria-hidden="true" />
        <span>Print / Save as PDF</span>
      </m.button>

      <m.button
        type="button"
        whileHover={reduceMotion ? undefined : { y: -1 }}
        whileTap={reduceMotion ? undefined : { scale: 0.97 }}
        onClick={() => copy(buildPlainTextResume(), setCopiedText)}
        className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 sm:px-4 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
      >
        {copiedText ? (
          <Check className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
        )}
        <span>{copiedText ? "Copied Text CV" : "Copy Text CV"}</span>
      </m.button>

      <m.button
        type="button"
        whileHover={reduceMotion ? undefined : { y: -1 }}
        whileTap={reduceMotion ? undefined : { scale: 0.97 }}
        onClick={() => copy(buildMarkdownResume(), setCopiedMarkdown)}
        className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 sm:px-4 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
      >
        {copiedMarkdown ? (
          <Check className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
        ) : (
          <FileCode2 className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
        )}
        <span>{copiedMarkdown ? "Copied Markdown CV" : "Copy Markdown CV"}</span>
      </m.button>

      <button type="button" className={extra} onClick={() => save(buildVCard(), "text/vcard;charset=utf-8", "Pritam-Chaurasiya.vcf")}>
        <Contact className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
        <span>Save contact</span>
      </button>

      <Link href="/qr/" className={extra}>
        <QrCode className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
        <span>QR &amp; Share</span>
      </Link>

      <button type="button" className={extra} onClick={() => save(buildMarkdownResume(), "text/markdown;charset=utf-8", "Pritam-Chaurasiya-Resume.md")}>
        <FileCode2 className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
        <span>Markdown file</span>
      </button>

      {resolvedPdfUrl ? (
        <>
          <a
            href={resolvedPdfUrl}
            download="Pritam-Chaurasiya-Resume.pdf"
            onClick={() => trackInteraction.downloadResume()}
            className={`inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 sm:px-5 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)] ${apiBase ? "" : "col-span-2"}`}
          >
            <Download className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span>Download PDF</span>
          </a>
          {apiBase && (
            <a
              href={getJsonResumeUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 font-mono text-xs text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--text)]"
            >
              <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
              <span>JSON Resume</span>
            </a>
          )}
        </>
      ) : (
        <span className="col-span-2 font-mono text-xs text-[var(--text-secondary)]">
          Browser Print dialog → Save as PDF (A4 optimized)
        </span>
      )}
      {manual && (
        <div className="col-span-2 w-full min-w-0 rounded-xl border border-[var(--border)] p-4 text-sm">
          <p role="status">Automatic copying is unavailable. Select the text below to copy it manually.</p>
          <textarea
            className="my-3 w-full rounded-lg bg-[var(--bg)] p-3 font-mono text-base"
            rows={6}
            aria-label="Résumé for manual copying"
            readOnly
            value={manual}
            onFocus={event => event.currentTarget.select()}
          />
          <button type="button" className="min-h-11 underline" onClick={() => setManual("")}>Close text</button>
        </div>
      )}
    </div>
  );
}
