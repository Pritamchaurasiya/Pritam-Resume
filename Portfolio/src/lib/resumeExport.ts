import { getFeaturedProject, portfolio } from "@/data/portfolio";

export const INDEPENDENT_STUDY =
  "Independent study in software engineering, data structures and full-stack web development.";

function educationSummary(): string {
  if (!portfolio.education.confirmed || !portfolio.education.entries.length) return INDEPENDENT_STUDY;
  return portfolio.education.entries
    .map((e) => `${[e.program, e.institution].filter(Boolean).join(", ")} (${e.status} ${e.period})`)
    .join("; ");
}

export function buildPlainTextResume(): string {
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
    `Tooling & Deepening: ${[...portfolio.resume.skills.toolingAndDevops, ...portfolio.resume.skills.currentlyDeepening].join(", ")}`,
    "",
    "EDUCATION",
    educationSummary(),
    "",
    "CERTIFICATIONS",
    ...portfolio.resume.certifications,
    "",
    "FEATURED PROJECT",
    `${featured.title} (${featured.statusLabel})`,
    featured.longDescription,
    `Stack: ${featured.technologies.join(", ")}`,
    ...featured.highlights.implemented.map((item) => `- Implemented: ${item}`),
    `Demo: ${featured.liveUrl ?? "N/A"} | Source: ${featured.githubUrl ?? "N/A"}`,
    "",
    "EXPERIENCE",
    ...portfolio.experience.items.flatMap((item) => [
      `${item.role} — ${item.context} (${item.period})`,
      ...item.points.map((pt) => `- ${pt}`),
    ]),
  ].join("\n");
}

export function buildMarkdownResume(): string {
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
    "## Education",
    educationSummary(),
    "",
    "## Certifications",
    ...portfolio.resume.certifications.map((item) => `- ${item}`),
    "",
    "## Featured Project",
    `### ${featured.title} (${featured.statusLabel})`,
    featured.longDescription,
    `- **Stack:** ${featured.technologies.join(", ")}`,
    ...featured.highlights.implemented.map((item) => `- Implemented: ${item}`),
    `- Demo: ${featured.liveUrl ?? "N/A"} | Source: ${featured.githubUrl ?? "N/A"}`,
    "",
    "## Experience",
    ...portfolio.experience.items.flatMap((item) => [
      `### ${item.role} — ${item.context} (${item.period})`,
      ...item.points.map((pt) => `- ${pt}`),
      "",
    ]),
  ].join("\n");
}

// vCard 3.0 is the version phone contact apps import most reliably.
const escapeVCard = (value: string) =>
  value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");

export function buildVCard(): string {
  const { fullName, positioning } = portfolio.identity;
  // vCard order: family; given; additional (middle) names.
  const words = fullName.trim().split(/\s+/);
  const family = words.length > 1 ? words.pop()! : "";
  const [given = "", ...middle] = words;
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeVCard(family)};${escapeVCard(given)};${escapeVCard(middle.join(" "))};;`,
    `FN:${escapeVCard(fullName)}`,
    `TITLE:${escapeVCard(positioning)}`,
    `EMAIL;TYPE=INTERNET:${portfolio.contact.email}`,
    `URL:${portfolio.siteUrl}`,
    `URL:${portfolio.contact.githubUrl}`,
    `URL:${portfolio.contact.linkedinUrl}`,
    "END:VCARD",
    "",
  ].join("\r\n");
}
