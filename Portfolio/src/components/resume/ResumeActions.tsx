"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Check, Copy, Download, FileCode2, FileJson, Printer } from "lucide-react";
import { getFeaturedProject, portfolio } from "@/data/portfolio";
import { useOptionalPortfolioUI, usePortfolioUI } from "@/components/providers/PortfolioProviders";
import { getJsonResumeUrl, getResumePdfUrl, useApiBaseUrl } from "@/lib/api";
import { trackInteraction } from "@/lib/analytics";

function buildPlainTextResume(): string {
  const featured = getFeaturedProject();
  const location = portfolio.identity.location.confirmed
    ? portfolio.identity.location.value
    : "";

  return [
    `${portfolio.identity.fullName} — ${portfolio.identity.positioning}`,
    `Email: ${portfolio.contact.email}`,
    `GitHub: ${portfolio.contact.githubUrl}`,
    `LinkedIn: ${portfolio.contact.linkedinUrl}`,
    ...(location ? [`Location: ${location}`] : []),
    "",
    "SUMMARY",
    portfolio.resume.professionalSummary,
    "",
    "TECHNICAL SKILLS",
    `Languages: ${portfolio.resume.skills.languages.join(", ")}`,
    `Frontend: ${portfolio.resume.skills.frontend.join(", ")}`,
    `Backend & Data: ${portfolio.resume.skills.backendAndData.join(", ")}`,
    `Tooling: ${portfolio.resume.skills.toolingAndDevops.join(", ")}`,
    "",
    "FEATURED PROJECT",
    `${featured.title} (${featured.statusLabel})`,
    featured.longDescription,
    `Demo: ${featured.liveUrl ?? "N/A"} | Source: ${featured.githubUrl ?? "N/A"}`,
    "",
    "PROJECT & LEARNING ACTIVITIES",
    ...portfolio.experience.items.flatMap((item) => [
      `${item.role} — ${item.context} (${item.period})`,
      ...item.points.map((pt) => `- ${pt}`),
    ]),
  ].join("\n");
}

function buildMarkdownResume(): string {
  const featured = getFeaturedProject();
  const location = portfolio.identity.location.confirmed
    ? portfolio.identity.location.value
    : "";

  return [
    `# ${portfolio.identity.fullName}`,
    `**${portfolio.identity.positioning}**`,
    "",
    `- Email: ${portfolio.contact.email}`,
    `- GitHub: ${portfolio.contact.githubUrl}`,
    `- LinkedIn: ${portfolio.contact.linkedinUrl}`,
    ...(location ? [`- Location: ${location}`] : []),
    "",
    "## Professional Summary",
    portfolio.resume.professionalSummary,
    "",
    "## Technical Skills",
    `- **Languages:** ${portfolio.resume.skills.languages.join(", ")}`,
    `- **Frontend:** ${portfolio.resume.skills.frontend.join(", ")}`,
    `- **Backend & Data:** ${portfolio.resume.skills.backendAndData.join(", ")}`,
    `- **Tooling & Deepening:** ${[...portfolio.resume.skills.toolingAndDevops, ...portfolio.resume.skills.currentlyDeepening].join(", ")}`,
    "",
    "## Featured Project",
    `### ${featured.title} (${featured.statusLabel})`,
    featured.longDescription,
    `- **Stack:** ${featured.technologies.join(", ")}`,
    ...featured.highlights.implemented.map((item) => `- Implemented: ${item}`),
    `- Demo: ${featured.liveUrl ?? "N/A"} | Source: ${featured.githubUrl ?? "N/A"}`,
    "",
    "## Project Experience & Learning Activities",
    ...portfolio.experience.items.flatMap((item) => [
      `### ${item.role} — ${item.context} (${item.period})`,
      ...item.points.map((pt) => `- ${pt}`),
      "",
    ]),
  ].join("\n");
}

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

  return (
    <div className="no-print flex flex-wrap items-center gap-2.5">
      <motion.button
        type="button"
        whileHover={reduceMotion ? undefined : { y: -1 }}
        whileTap={reduceMotion ? undefined : { scale: 0.97 }}
        onClick={handlePrint}
        className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
      >
        <Printer className="h-4 w-4" aria-hidden="true" />
        <span>Print / Save as PDF</span>
      </motion.button>

      <motion.button
        type="button"
        whileHover={reduceMotion ? undefined : { y: -1 }}
        whileTap={reduceMotion ? undefined : { scale: 0.97 }}
        onClick={() => copy(buildPlainTextResume(), setCopiedText)}
        className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
      >
        {copiedText ? (
          <Check className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
        )}
        <span>{copiedText ? "Copied Text CV" : "Copy Text CV"}</span>
      </motion.button>

      <motion.button
        type="button"
        whileHover={reduceMotion ? undefined : { y: -1 }}
        whileTap={reduceMotion ? undefined : { scale: 0.97 }}
        onClick={() => copy(buildMarkdownResume(), setCopiedMarkdown)}
        className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
      >
        {copiedMarkdown ? (
          <Check className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
        ) : (
          <FileCode2 className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
        )}
        <span>{copiedMarkdown ? "Copied Markdown CV" : "Copy Markdown CV"}</span>
      </motion.button>

      {resolvedPdfUrl ? (
        <>
          <a
            href={resolvedPdfUrl}
            download="Pritam-Chaurasiya-Resume.pdf"
            onClick={() => trackInteraction.downloadResume()}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
          >
            <Download className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span>Download PDF</span>
          </a>
          {apiBase && (
            <a
              href={getJsonResumeUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 font-mono text-xs text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--text)]"
            >
              <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
              <span>JSON Resume</span>
            </a>
          )}
        </>
      ) : (
        <span className="font-mono text-xs text-[var(--text-secondary)]">
          Browser Print dialog → Save as PDF (A4 optimized)
        </span>
      )}
      {manual && (
        <div className="w-full min-w-0 rounded-xl border border-[var(--border)] p-4 text-sm">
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
