import { getFeaturedProject, portfolio } from "@/data/portfolio";

export interface TerminalEntry {
  readonly command: string;
  readonly output: readonly string[];
  readonly kind?: "info" | "clear" | "error";
}

export const TERMINAL_COMMANDS = [
  "help",
  "whoami",
  "stack",
  "learninghub",
  "routes",
  "workflow",
  "contact",
  "shortcuts",
  "backend",
  "pdf",
  "clear",
] as const;

export type TerminalCommandName = (typeof TERMINAL_COMMANDS)[number];

/**
 * Autocompletes a terminal prefix against known commands; returns the matching
 * suffix or completed token when uniquely or first-matched.
 */
export function autocompleteTerminalCommand(prefix: string): string {
  const normalized = prefix.trim().toLowerCase();
  if (!normalized) return TERMINAL_COMMANDS[0];
  const match = TERMINAL_COMMANDS.find((cmd) => cmd.startsWith(normalized));
  return match ?? prefix;
}

/**
 * Evaluates a developer terminal query synchronously against the centralized
 * portfolio configuration so all facts remain repository-grounded.
 */
export function runTerminalCommand(rawInput: string): TerminalEntry {
  const trimmed = rawInput.trim();
  const cmd = trimmed.toLowerCase();
  const featured = getFeaturedProject();

  if (!cmd) {
    return {
      command: trimmed,
      output: ["Type 'help' to list available commands."],
      kind: "info",
    };
  }

  switch (cmd) {
    case "help":
      return {
        command: trimmed,
        output: [
          "Available commands:",
          "  help         List available terminal commands",
          "  whoami       Identity and role",
          "  stack        Verified languages, frontend, backend & tooling",
          "  learninghub  Featured build highlights & live/repo links",
          "  routes       All routes in this App Router portfolio",
          "  workflow     19-step Idea-to-Iteration engineering discipline",
          "  contact      Email, GitHub, and LinkedIn handles",
          "  shortcuts    Global keyboard shortcuts across the site",
          "  backend      Inspect Python Django 5 backend API & health",
          "  pdf          A4 Vector PDF & JSON-Resume export endpoints",
          "  clear        Clear terminal history",
        ],
        kind: "info",
      };

    case "whoami":
      return {
        command: trimmed,
        output: [
          `${portfolio.identity.fullName} — ${portfolio.identity.positioning}`,
          portfolio.identity.aboutSupporting,
          ...(portfolio.identity.location.confirmed ? [`Location: ${portfolio.identity.location.value}`] : []),
          `Focus: ${portfolio.identity.currentFocus}`,
        ],
        kind: "info",
      };

    case "stack":
      return {
        command: trimmed,
        output: [
          `Languages : ${portfolio.resume.skills.languages.join(", ")}`,
          `Frontend  : ${portfolio.resume.skills.frontend.join(", ")}`,
          `Backend   : ${portfolio.resume.skills.backendAndData.join(", ")}`,
          `Tooling   : ${portfolio.resume.skills.toolingAndDevops.join(", ")}`,
        ],
        kind: "info",
      };

    case "learninghub":
      return {
        command: trimmed,
        output: [
          `${featured.title} [${featured.statusLabel}]`,
          featured.tagline,
          `Implemented: ${featured.highlights.implemented.join(" | ")}`,
          `Live Demo : ${featured.liveUrl ?? "Not set"}`,
          `Source    : ${featured.githubUrl ?? "Not set"}`,
        ],
        kind: "info",
      };

    case "routes":
      return {
        command: trimmed,
        output: [
          "/            Editorial portfolio overview",
          "/work/       LearningHub deep dive & project rail",
          "/letter/     A personal letter from Pritam",
          "/now/        Current focus & open collaboration goals",
          "/notes/      Concise learning notes",
          "/blog/       Technical articles & RSS feed (/feed.xml)",
          "/playground/ Browser tools, CLI terminal & Theme Studio",
          "/uses/       Daily development tools & workflow setup",
          "/about/      Bio, interests & independent study",
          "/approach/   4-stage model & 19-step workflow lifecycle",
          "/resume/     Online printable A4 résumé",
          "/qr/         Branded QR codes, vCard QR, business card & share poster",
          "/contact/    Project inquiry builder, mailto composer & FAQ",
          "/colophon/   Architecture rules, tokens & this CLI",
          "/games/      4-game arcade (Pi Rush, Reaction, Memory, Orbit)",
        ],
        kind: "info",
      };

    case "workflow":
      return {
        command: trimmed,
        output: [
          "19-Step Product Delivery Workflow:",
          "  01-04 Discover : Idea, Research, Define the User, PRD",
          "  05-09 Design   : Tech Stack, Architecture, Design, Rules, Tasks",
          "  10-14 Build    : Setup, Development, Testing, Security Review, Code Review",
          "  15-19 Ship     : Preview Deploy, QA Testing, Production Deploy, Monitoring, Iteration",
        ],
        kind: "info",
      };

    case "contact":
      return {
        command: trimmed,
        output: [
          `Email    : ${portfolio.contact.email}`,
          `GitHub   : ${portfolio.contact.githubUrl}`,
          `LinkedIn : ${portfolio.contact.linkedinUrl}`,
        ],
        kind: "info",
      };

    case "shortcuts":
      return {
        command: trimmed,
        output: [
          "Ctrl/Cmd+K or /  Open Command Palette",
          "N                Open Portfolio Guide (English / Hinglish)",
          "G                Jump to Games Arcade (/games/)",
          "T                Toggle Light Editorial / Dark Charcoal theme",
          "Shift+T          Open Theme Studio (presets, accent & contrast)",
          "?                Open Keyboard Shortcuts dialog",
          "Esc              Close active dialog or drawer",
        ],
        kind: "info",
      };

    case "backend":
      return {
        command: trimmed,
        output: [
          "Django 5.0 + DRF + Daphne ASGI Backend:",
          "  Endpoints : /api/v1/resume/, /api/v1/resume/pdf/, /api/v1/contact/inquiries/",
          "  Extras    : /api/v1/blog/posts/, /api/v1/games/, /api/v1/assistant/ask/",
          "  Docs      : /api/docs/ (OpenAPI 3.1 Swagger UI) · /resume/live/",
        ],
        kind: "info",
      };

    case "pdf":
      return {
        command: trimmed,
        output: [
          "A4 Vector PDF & ATS Resume Exports:",
          "  PDF       : /api/v1/resume/pdf/?download=1 (ReportLab A4, SHA-256 cached)",
          "  JSON-CV   : /api/v1/resume/json-resume/ (jsonresume.org v1 schema)",
          "  Plain-TXT : /api/v1/resume/txt/",
        ],
        kind: "info",
      };

    case "clear":
      return {
        command: trimmed,
        output: [],
        kind: "clear",
      };

    default:
      return {
        command: trimmed,
        output: [
          `Unknown command '${trimmed}'. Type 'help' or press Tab to autocomplete.`,
        ],
        kind: "error",
      };
  }
}
