export type ProjectCategory = "product" | "experiment" | "open-source";

export type ProjectStatus = "verified" | "in-progress" | "planned";

export interface Project {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  longDescription: string;
  category: ProjectCategory;
  status: ProjectStatus;
  statusLabel: string;
  technologies: string[];
  liveUrl?: string;
  githubUrl?: string;
  image?: string;
  imageAlt?: string;
  highlights: {
    implemented: string[];
    inProgress: string[];
    planned: string[];
  };
  architectureNotes: string[];
}

/**
 * A fully-populated project safe to render directly. Unlike {@link Project},
 * `image` and `imageAlt` are required because `getFeaturedProject` always
 * returns a fallback with empty defaults when the projects list is empty.
 */
export type SafeProject = Omit<Project, "image" | "imageAlt"> & {
  image: string;
  imageAlt: string;
}

export interface BaseEditableField {
  label: string;
  placeholderNote: string;
}

export interface ConfirmedEditableField extends BaseEditableField {
  confirmed: true;
  value: string;
}

export interface UnconfirmedEditableField extends BaseEditableField {
  confirmed: false;
  /**
   * Placeholder value shown until the field is confirmed. Do not treat as
   * verified data when `confirmed` is false.
   */
  value: string;
}

export type EditableField = ConfirmedEditableField | UnconfirmedEditableField;

export interface Capability {
  number: string;
  title: string;
  summary: string;
  projectStack: string[];
  personalFocus: string[];
}

/** One "config window" of the About page stack. */
export interface StackGroup {
  file: string;
  title: string;
  items: Array<{ name: string; tag: string }>;
}

export interface ApproachStep {
  number: string;
  title: string;
  summary: string;
  details: string;
  touchpoints: string[];
}

export interface NavItem {
  label: string;
  href: string;
  description?: string;
}

export interface GameMetadata {
  id: "pi-rush" | "reaction" | "memory" | "orbit";
  number: string;
  title: string;
  subtitle: string;
  description: string;
  controls: string;
  storageKey: string;
  scoreUnit: string;
  betterDirection: "lower" | "higher";
}

export interface LetterContent {
  eyebrow: string;
  headline: string;
  subtext: string;
  salutation: string;
  paragraphs: string[];
  signoff: string;
  signature: string;
  signatureRole: string;
  principles: Array<{
    number: string;
    title: string;
    detail: string;
  }>;
}

export interface NowItem {
  label: string;
  title: string;
  detail: string;
}

export interface UseItem {
  name: string;
  category: "Editor" | "Version Control" | "Workflow" | "DevOps" | "Testing" | "Runtime";
  detail: string;
}

export interface LearningNote {
  id: string;
  tag: string;
  title: string;
  body: string;
  relatedBlogSlug?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company?: string;
  avatar?: string;
  content: string;
  relationship: string;
  date?: string;
  linkedinUrl?: string;
  /**
   * Set to `true` only once a real, verified testimonial has been added.
   * Placeholder entries default to `false` so they are never rendered.
   */
  visible?: boolean;
}

export interface PortfolioConfig {
  identity: {
    fullName: string;
    wordmark: string;
    positioning: string;
    manifesto: string;
    heroEyebrow: string;
    heroHeadline: string;
    heroSupporting: string;
    aboutSupporting: string;
    portraitSrc: string;
    portraitAlt: string;
    availabilityLabel: EditableField;
    location: EditableField;
    currentFocus: string;
    interests: string[];
    work: {
      title: string;
      company: string;
      experience: string;
      speciality: string;
    };
  };
  about: {
    headline: string;
    paragraphs: string[];
  };
  capabilitiesIntro: {
    title: string;
    intro: string;
  };
  stack: {
    title: string;
    intro: string;
    groups: StackGroup[];
  };
  contact: {
    email: string;
    githubUrl: string;
    githubHandle: string;
    linkedinUrl: string;
    linkedinLabel: string;
    headline: string;
    subtext: string;
  };
  education: {
    confirmed: boolean;
    placeholderNotice: string;
    entries: Array<{
      institution: string;
      program: string;
      period: string;
      status: string;
      notes: string;
    }>;
  };
  experience: {
    summaryNote: string;
    items: Array<{
      role: string;
      context: string;
      period: string;
      type: "employment" | "project-experience" | "learning-activity";
      points: string[];
    }>;
  };
  resume: {
    pdfUrl: string | null;
    pdfNote: string;
    professionalSummary: string;
    skills: {
      languages: string[];
      frontend: string[];
      backendAndData: string[];
      toolingAndDevops: string[];
      currentlyDeepening: string[];
    };
    certifications: string[];
    achievementsNote: string;
  };
  principles: Array<{
    title: string;
    detail: string;
  }>;
  capabilities: Capability[];
  approach: ApproachStep[];
  projects: Project[];
  games: GameMetadata[];
  letter: LetterContent;
  now: NowItem[];
  uses: UseItem[];
  notes: LearningNote[];
  contactFaq: FaqItem[];
  colophon: {
    summary: string;
    stack: Array<{ layer: string; choice: string; rationale: string }>;
    palette: Array<{ name: string; hex: string; role: string }>;
    architectureRules: string[];
  };
  testimonials: Testimonial[];
  siteUrl: string;
}

/**
 * Validation problems found in a {@link PortfolioConfig}. Each entry is a
 * dot-path describing the missing or invalid field.
 */
export type ConfigValidationProblem = string;

/**
 * Checks required fields of a portfolio config at build time and throws when
 * any required field is missing or empty. Import and call this from the data
 * module so misconfigured config fails the build rather than shipping blank
 * values to the client.
 *
 * @param config - The portfolio config to validate.
 * @throws {Error} when any required field is missing or empty.
 */
export function validatePortfolioConfig(config: PortfolioConfig): void {
  const problems: string[] = [];

  const requireString = (path: string, value: unknown) => {
    if (typeof value !== "string" || value.trim().length === 0) {
      problems.push(path);
    }
  };

  const requireNonEmptyArray = (path: string, value: unknown) => {
    if (!Array.isArray(value) || value.length === 0) {
      problems.push(path);
    }
  };

  requireString("identity.fullName", config.identity.fullName);
  requireString("identity.wordmark", config.identity.wordmark);
  requireString("identity.positioning", config.identity.positioning);
  requireString("identity.heroHeadline", config.identity.heroHeadline);
  requireString("identity.portraitSrc", config.identity.portraitSrc);
  requireString("contact.email", config.contact.email);
  requireString("contact.githubUrl", config.contact.githubUrl);
  requireString("contact.linkedinUrl", config.contact.linkedinUrl);
  requireString("resume.professionalSummary", config.resume.professionalSummary);
  requireNonEmptyArray("resume.skills.languages", config.resume.skills.languages);
  requireNonEmptyArray("projects", config.projects);

  if (problems.length > 0) {
    throw new Error(
      `Invalid portfolio config: missing or empty required fields - ${problems.join(", ")}`,
    );
  }
}
