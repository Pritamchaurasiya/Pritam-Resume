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
  const [copiedText, setCopiedText] = useState(false);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);

  const resolvedPdfUrl = portfolio.resume.pdfUrl ?? process.env.NEXT_PUBLIC_RESUME_PDF ?? (apiBase ? getResumePdfUrl(true) : null);

  const handlePrint = () => {
    playSound("tick");
    window.print();
  };

  const handleCopyPlainText = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainTextResume());
      playSound("confirm");
      setCopiedText(true);
      window.setTimeout(() => setCopiedText(false), 2400);
    } catch {
      setCopiedText(false);
    }
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdownResume());
      playSound("confirm");
      setCopiedMarkdown(true);
      window.setTimeout(() => setCopiedMarkdown(false), 2400);
    } catch {
      setCopiedMarkdown(false);
    }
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
        onClick={handleCopyPlainText}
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
        onClick={handleCopyMarkdown}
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
    </div>
  );
}
