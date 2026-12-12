import {
  validatePortfolioConfig,
  type PortfolioConfig,
  type Project,
  type SafeProject,
  type Testimonial,
} from "@/types/portfolio";

export const portfolio: PortfolioConfig = {
  /**
   * Canonical site URL. Falls back to the production Pages domain when the
   * environment variable is not set.
   */
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://pritam-resume.pages.dev",
  /**
   * Site identity and editorial copy. Fields wrapped in EditableField entries
   * are intentionally unconfirmed until the owner fills in real values.
   */
  identity: {
    fullName: "Pritam Chaurasiya",
    wordmark: "pritam.",
    positioning: "Student Developer · Web & Software Projects",
    manifesto: "Building useful products. Learning deeply. Shipping with purpose.",
    heroEyebrow: "STUDENT DEVELOPER / PRODUCT BUILDER",
    heroHeadline: "I turn ideas into useful digital products.",
    heroSupporting:
      "I'm Pritam Chaurasiya. I explore software development, build web applications and work towards creating products that solve practical problems.",
    aboutSupporting:
      "I'm Pritam Chaurasiya, a student developer exploring web technologies, software engineering and practical product development. I enjoy learning how products work, building real applications and improving them through iteration.",
    portraitSrc: "/images/pritam-portrait.jpg",
    portraitAlt: "Portrait of Pritam Chaurasiya",
    availabilityLabel: {
      label: "Availability",
      value: "Open to student collaborations & entry-level learning opportunities (editable)",
      confirmed: false,
      placeholderNote:
        "Confirm your availability status in src/data/portfolio.ts before publishing a recruiting badge.",
    },
    location: {
      label: "Location",
      value: "To be confirmed (editable)",
      confirmed: false,
      placeholderNote:
        "Add your confirmed city or region in src/data/portfolio.ts when ready to publish.",
    },
    currentFocus: "Web engineering, full-stack product architecture & practical software design",
    interests: [
      "Web development",
      "Software engineering",
      "Educational technology",
      "Clean user interfaces",
      "Backend systems & APIs",
    ],
  },
  /**
   * Contact methods. All links point to real, owned profiles.
   */
  contact: {
    email: "pritamgamingxyz@gmail.com",
    githubUrl: "https://github.com/Pritamchaurasiya",
    githubHandle: "github.com/Pritamchaurasiya",
    linkedinUrl: "https://www.linkedin.com/in/pritam-chaurasiya-261a13367",
    linkedinLabel: "linkedin.com/in/pritam-chaurasiya-261a13367",
    headline: "Have an idea? Let's build something meaningful.",
    subtext:
      "Reach out by email or connect via GitHub and LinkedIn. Messages compose directly into your email client — no fake form submissions.",
  },
  /**
   * Education entries. `confirmed` is false until a real institution is added;
   * entries contain placeholder text and must not be displayed as verified.
   */
  education: {
    confirmed: false,
    placeholderNotice:
      "Editable education section — add your confirmed institution, program, and academic dates in src/data/portfolio.ts.",
    entries: [
      {
        institution: "[Institution name — editable]",
        program: "[Degree / academic program — editable]",
        period: "[Session dates — editable]",
        status: "Placeholder pending confirmation",
        notes:
          "Focusing independently on software engineering fundamentals, web development, data structures, and full-stack product building.",
      },
    ],
  },
  /**
   * Project and learning experience. All entries are self-directed or
   * repository-verified work — no invented employment or contracts.
   */
  experience: {
    summaryNote:
      "Verified project work and self-directed engineering practice — no invented employment, client contracts, or inflated timelines.",
    items: [
      {
        role: "Creator & Developer — LearningHub",
        context: "Independent Project (github.com/Pritamchaurasiya/Learning_Hub)",
        period: "Active / Ongoing",
        type: "project-experience",
        points: [
          "Designing and building an e-learning platform exploring structured courses, interactive ebooks, assessments, and AI-assisted tutoring.",
          "Working across a Django REST Framework backend (modular domain apps for users, courses, ebooks, tests, and AI tutor) and Flutter / React web interfaces.",
          "Deployed a public web preview on Cloudflare Pages (learninghub-385.pages.dev) with container and CI configuration in the repository.",
        ],
      },
      {
        role: "Self-Directed Web & Software Engineering Practice",
        context: "Independent Learning & Portfolio Systems",
        period: "Ongoing",
        type: "learning-activity",
        points: [
          "Building accessible, responsive web interfaces using Next.js App Router, React, TypeScript, and Tailwind CSS.",
          "Practicing API design, relational data modeling with PostgreSQL, background task queues with Celery/Redis, and automated UI verification.",
        ],
      },
    ],
  },
  /**
   * Résumé data. `pdfUrl` is null until a verified PDF is added to public/resume/.
   */
  resume: {
    pdfUrl: null,
    pdfNote:
      "Use the Print / Save as PDF button to export an A4-formatted PDF directly from your browser. A direct PDF download link will appear once a verified PDF file is added to public/resume/.",
    professionalSummary:
      "Student developer exploring full-stack web engineering, cross-platform interfaces, and practical software products. Focused on clear architecture, honest documentation of real capabilities, and steady improvement through hands-on building.",
    skills: {
      languages: ["TypeScript", "JavaScript", "Python", "Dart", "HTML5 & CSS3", "SQL"],
      frontend: ["Next.js (App Router)", "React", "Tailwind CSS", "Flutter", "Responsive & Accessible UI"],
      backendAndData: [
        "Django & Django REST Framework (project stack)",
        "Django Channels (project stack)",
        "PostgreSQL (project stack)",
        "Redis & Celery (project stack)",
      ],
      toolingAndDevops: ["Git & GitHub", "Docker (project config)", "GitHub Actions (CI config)", "Cloudflare Pages"],
      currentlyDeepening: [
        "Strict TypeScript patterns",
        "WCAG 2.2 AA accessibility",
        "Automated testing & Core Web Vitals",
      ],
    },
    certificationsNote: "No unverified certifications listed. Add confirmed certificates in src/data/portfolio.ts.",
    achievementsNote: "No fabricated awards or metrics listed. Add confirmed milestones in src/data/portfolio.ts.",
  },
  /**
   * Engineering principles guiding the portfolio and its builds.
   */
  principles: [
    {
      title: "Build for real people.",
      detail: "Start from a genuine usability problem, not a checklist of buzzwords.",
    },
    {
      title: "Prefer understandable architecture.",
      detail: "Clear modules and readable code beat clever abstractions every time.",
    },
    {
      title: "Keep interfaces purposeful.",
      detail: "Every control, border, and transition should earn its place on the page.",
    },
    {
      title: "Make software maintainable.",
      detail: "Typed data models, honest documentation, and predictable state make iteration safe.",
    },
    {
      title: "Improve through consistent iteration.",
      detail: "Ship a solid foundation, test it in real browsers, and refine what breaks.",
    },
  ],
  /**
   * Capability areas with the project stack behind each.
   */
  capabilities: [
    {
      number: "01",
      title: "Backend & Data",
      summary:
        "Structured APIs, relational schemas, and asynchronous workflows explored through LearningHub and backend coursework.",
      projectStack: ["Python", "Django REST Framework", "PostgreSQL", "Redis", "Celery", "Django Channels"],
      personalFocus: ["REST API design", "Auth & session modeling", "Data validation"],
    },
    {
      number: "02",
      title: "Frontend & Interface",
      summary:
        "Calm editorial layouts, interactive flows, and cross-platform UI experiments built with strong typography and keyboard support.",
      projectStack: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Flutter / Dart"],
      personalFocus: ["Semantic HTML", "Accessible components", "Responsive CSS"],
    },
    {
      number: "03",
      title: "Development & Deployment",
      summary:
        "Version-controlled workflows, containerized environment setup, and static/edge hosting with real verification.",
      projectStack: ["Docker", "GitHub Actions", "Cloudflare Pages"],
      personalFocus: ["Git & GitHub", "Browser DevTools", "Automated checks"],
    },
  ],
  /**
   * Four-step development approach used across projects.
   */
  approach: [
    {
      number: "01",
      title: "Discover",
      summary: "Clarify the actual problem before writing code.",
      details:
        "Read existing workflows, map constraints, and separate what is confirmed from what still needs exploration.",
      touchpoints: ["Understand the problem", "Study users", "Identify requirements"],
    },
    {
      number: "02",
      title: "Design",
      summary: "Structure data, routes, and visual hierarchy early.",
      details:
        "Define clean TypeScript contracts, calm typography, and the simplest architecture that supports real growth.",
      touchpoints: ["Define the experience", "Plan architecture", "Structure information"],
    },
    {
      number: "03",
      title: "Build",
      summary: "Implement modular components and verify behavior.",
      details:
        "Keep Server Components default, isolate client interactivity, and test edge cases across mobile and desktop.",
      touchpoints: ["Develop interfaces", "Implement logic", "Test functionality"],
    },
    {
      number: "04",
      title: "Improve",
      summary: "Audit performance, accessibility, and real-world clarity.",
      details:
        "Run type checks, lint, keyboard audits, and responsive inspections, fixing issues directly rather than hiding them.",
      touchpoints: ["Evaluate results", "Fix problems", "Optimize performance"],
    },
  ],
  /**
   * Featured projects. `getFeaturedProject()` returns the first entry or a
   * safe fallback so consumers never need non-null assertions.
   */
  projects: [
    {
      id: "learninghub",
      slug: "learninghub",
      title: "LearningHub",
      tagline: "E-learning platform & AI-assisted study workspace",
      description:
        "An e-learning platform project exploring structured learning experiences, AI-assisted tutoring and interactive educational tools.",
      longDescription:
        "LearningHub is an ongoing full-stack e-learning exploration spanning structured courses, interactive ebooks, assessments, and AI-assisted tutoring. The repository combines a modular Django REST Framework backend with Flutter and React web interfaces and a live Cloudflare Pages preview.",
      category: "product",
      status: "in-progress",
      statusLabel: "In progress — verified from repository",
      technologies: [
        "Flutter / Dart",
        "Django REST Framework",
        "PostgreSQL",
        "Redis",
        "Celery",
        "Django Channels",
        "Docker",
        "GitHub Actions",
      ],
      liveUrl: "https://learninghub-385.pages.dev",
      githubUrl: "https://github.com/Pritamchaurasiya/Learning_Hub",
      image: "/images/learninghub-preview.svg",
      imageAlt: "Editorial interface preview for LearningHub platform",
      highlights: {
        implemented: [
          "Modular Django backend apps (users, courses, ebooks, tests_engine, ai_tutor, gamification, problems, social, ecommerce)",
          "Public web demo deployed on Cloudflare Pages (learninghub-385.pages.dev)",
          "Docker Compose, Nginx, and GitHub Actions CI configuration present in repository",
          "Flutter client workspace and React + TypeScript frontend modules",
        ],
        inProgress: [
          "End-to-end integration and stabilization across frontend and backend modules",
          "Refining AI-assisted tutoring and interactive study flows",
          "Consolidating legacy vs canonical modules inside the repository",
        ],
        planned: [
          "Comprehensive automated test coverage across all API endpoints",
          "Accessibility and performance audit of the production web client",
          "Production release hardening and user feedback loop",
        ],
      },
      architectureNotes: [
        "Backend organized into domain-specific Django apps under django_backend/apps/ with DRF, SimpleJWT, Channels, and Celery.",
        "Database & caching layer designed around PostgreSQL and Redis, with SQLite/in-memory fallbacks for local development.",
        "Repository includes both a Flutter desktop/web client and a React + Vite TypeScript web workspace.",
      ],
    },
    {
      id: "learninghub-backend",
      slug: "learninghub-backend",
      title: "LearningHub API & Async Core",
      tagline: "Modular Django REST, Postgres & Celery workspace",
      description:
        "Domain-isolated Django backend powering courses, ebook progress, assessments, and contextual AI study tutoring.",
      longDescription:
        "Organized under django_backend/apps/ inside Learning_Hub, the backend cleanly separates identity, curriculum delivery, assessment attempts, and real-time study sessions with Docker Compose and CI definitions.",
      category: "open-source",
      status: "in-progress",
      statusLabel: "Open source module · Learning_Hub",
      technologies: [
        "Python",
        "Django REST Framework",
        "PostgreSQL",
        "Redis",
        "Celery",
        "Django Channels",
        "Docker",
      ],
      githubUrl: "https://github.com/Pritamchaurasiya/Learning_Hub",
      image: "/images/backend-architecture.svg",
      imageAlt: "Architecture diagram of LearningHub Django REST domain apps and Postgres/Redis layer",
      highlights: {
        implemented: [
          "Separate domain apps for users, courses, ebooks, tests_engine, ai_tutor, and social",
          "PostgreSQL persistence paired with Redis cache/broker configuration",
          "Docker Compose and GitHub Actions definitions for repeatable setup",
        ],
        inProgress: [
          "Expanding integration test coverage across protected API routes",
          "Refining async Celery task pipelines and WebSocket study state",
        ],
        planned: [
          "Full OpenAPI contract checks in automated CI",
        ],
      },
      architectureNotes: [
        "Explicit separation between API serialization, domain models, and background task queues.",
        "Designed with local fallback support alongside production Postgres + Redis containers.",
      ],
    },
    {
      id: "pritam-portfolio",
      slug: "pritam-portfolio",
      title: "Editorial Portfolio & Résumé",
      tagline: "Next.js 16 App Router, Canvas + Lenis, Theme Studio & Interactive CV",
      description:
        "Story-driven developer portfolio combining an interactive knot sculpture, cmdk palette, Theme Studio, Playground utilities, Pi Rush arcade, and interactive A4 résumé.",
      longDescription:
        "Built from a centralized strict TypeScript schema without fabricated metrics. Combines warm editorial paper tokens, Theme Studio accessibility presets, MDX notes, static RSS, 4 lazy-loaded mini-games, and an interactive scrollable web résumé.",
      category: "open-source",
      status: "verified",
      statusLabel: "Verified · Unified Next.js 16 App",
      technologies: [
        "Next.js 16",
        "React 19",
        "TypeScript",
        "GSAP + Lenis",
        "Framer Motion",
        "cmdk",
        "Tailwind CSS v4",
        "Vitest",
      ],
      githubUrl: "https://github.com/Pritamchaurasiya",
      image: "/images/portfolio-system.svg",
      imageAlt: "Preview of Pritam editorial portfolio, interactive sculpture, and Command Palette architecture",
      highlights: {
        implemented: [
          "Canvas sculpture with pointer input, pause controls and reduced motion",
          "cmdk Command Palette (⌘K), Theme Studio (Shift+T), and Portfolio Guide (N)",
          "Interactive Web Résumé (/resume/) with scroll-spy, skill spotlight, Markdown copy & A4 print CSS",
          "Playground utilities, 4-game arcade (Pi Rush + Canvas Orbit Dodge), /letter/, /now/, /notes/, /uses/",
        ],
        inProgress: [
          "Adding confirmed academic timeline & downloadable signed PDF résumé",
        ],
        planned: [
          "Publishing dedicated production deployment on Cloudflare Workers Static Assets",
        ],
      },
      architectureNotes: [
        "Server Components render core text into HTML; interactive islands isolate GSAP/Lenis and overlays cleanly.",
        "Strict CSP headers and zero third-party trackers configured via public/_headers.",
      ],
    },
    {
      id: "browser-arcade-cli",
      slug: "browser-arcade-cli",
      title: "Browser Arcade & CLI Inspector",
      tagline: "Lazy-loaded canvas experiments & developer terminal",
      description:
        "Zero-bloat client experiments isolated on /games/ and /colophon/ — Reaction Timer, Memory Match, Orbit Dodge, and CLI.",
      longDescription:
        "Isolates interactive canvas rendering, local best-score persistence, and a keyboard-first portfolio CLI inspector with Tab autocomplete and command history outside core content pages.",
      category: "experiment",
      status: "verified",
      statusLabel: "Experiment · Live on /games/ & /colophon/",
      technologies: [
        "HTML5 Canvas",
        "TypeScript",
        "next/dynamic",
        "Web Audio API",
        "Vitest",
      ],
      liveUrl: "/games/",
      githubUrl: "https://github.com/Pritamchaurasiya",
      image: "/images/arcade-cli-preview.svg",
      imageAlt: "Preview of Orbit Dodge Canvas arcade and interactive CLI inspector",
      highlights: {
        implemented: [
          "Theme-aware HTML5 Canvas Orbit Dodge, Reaction Timer, and Memory Match",
          "Developer CLI on /colophon/ with Tab autocomplete and command history",
          "Strict SSR-safe localStorage persistence with unit test coverage",
        ],
        inProgress: [
          "Adding keyboard-only practice presets inside the arcade hub",
        ],
        planned: [
          "Optional shareable score snapshots without external servers",
        ],
      },
      architectureNotes: [
        "Loaded via next/dynamic({ ssr: false }) so game bundles stay excluded from main routes.",
        "Canvas colors dynamically read CSS variables for Editorial and Charcoal themes.",
      ],
    },
  ],
  /**
   * Mini arcade games. `GameMetadata.id` is a union of the known game ids.
   */
  games: [
    {
      id: "pi-rush",
      number: "00",
      title: "Pi Rush",
      subtitle: "60s 3-Round Brain Arcade",
      description:
        "Featured 60-second sprint cycling through Quick Math, Pattern Memory, and Reaction Tap every 15 seconds with daily seeded runs and local best scores.",
      controls: "1–4 keys for choices · Enter / Click for tap",
      storageKey: "pritam_game_best_pi_rush_score",
      scoreUnit: "pts",
      betterDirection: "higher",
    },
    {
      id: "reaction",
      number: "01",
      title: "Reaction Timer",
      subtitle: "Reflex & Focus Calibration",
      description:
        "Wait for the warm terracotta signal, then click or press Space as quickly as possible without jumping early.",
      controls: "Click / Tap or Spacebar",
      storageKey: "pritam_game_best_reaction_ms",
      scoreUnit: "ms",
      betterDirection: "lower",
    },
    {
      id: "memory",
      number: "02",
      title: "Memory Match",
      subtitle: "Pattern Recall Grid",
      description:
        "Flip editorial glyph cards and match all 6 pairs in as few moves as possible with full keyboard support.",
      controls: "Click / Tap or Tab + Enter",
      storageKey: "pritam_game_best_memory_moves",
      scoreUnit: "moves",
      betterDirection: "lower",
    },
    {
      id: "orbit",
      number: "03",
      title: "Orbit Dodge",
      subtitle: "HTML5 Canvas Arcade",
      description:
        "Steer your dot along the orbital ring and switch lanes to dodge incoming geometric obstacles.",
      controls: "Space / ↑↓ / Click or Tap to flip orbit lane",
      storageKey: "pritam_game_best_orbit_score",
      scoreUnit: "pts",
      betterDirection: "higher",
    },
  ],
  letter: {
    eyebrow: "A Letter From Pritam",
    headline: "A letter, not a pitch.",
    subtext:
      "Written plainly — who I am, what I am learning, and how I approach software and products.",
    salutation: "Dear Reader,",
    paragraphs: [
      "I am Pritam Chaurasiya — a student developer, product builder, and aspiring software engineer. I enjoy building practical products, inspecting how reliable systems work under the hood, and refining my code through honest testing and iteration.",
      "Working on LearningHub taught me that a useful product begins long before styling components. It starts with keeping the learner's journey calm, checking what the codebase actually implements before making claims, and preferring understandable architecture over flashy complexity.",
      "My day-to-day workflow follows a clear engineering discipline: understand the problem thoroughly, design readable data structures, test interactions cleanly, review edge cases, and improve step by step.",
      "I am currently looking for learning opportunities, internships, and thoughtful collaborations with builders who care about craft and clarity. If you have feedback, an idea, or an opportunity to learn together, I would be glad to hear from you.",
    ],
    signoff: "With purpose,",
    signature: "Pritam Chaurasiya",
    signatureRole: "Student Developer · Product Builder",
    principles: [
      {
        number: "01",
        title: "Build for real people.",
        detail: "A product is only useful when someone can navigate, understand, and rely on it comfortably.",
      },
      {
        number: "02",
        title: "Prefer clear architecture.",
        detail: "Readable abstractions and verified contracts outlast clever shortcuts.",
      },
      {
        number: "03",
        title: "Iterate with honesty.",
        detail: "Small, testable improvements compound faster than big unverified promises.",
      },
    ],
  },
  now: [
    {
      label: "Current Focus",
      title: "Web engineering & practical product building",
      detail:
        "Deepening full-stack TypeScript, React, Next.js, and backend fundamentals while keeping documentation grounded in real code.",
    },
    {
      label: "Building",
      title: "LearningHub (In Progress)",
      detail:
        "Refining structured lesson flows, AI-assisted tutoring interactions, and auditing features directly against the Learning_Hub repository.",
    },
    {
      label: "Engineering Discipline",
      title: "Testing, accessibility & performance",
      detail:
        "Practicing strict TypeScript types, automated Vitest suites, keyboard navigation, reduced-motion safety, and static-first delivery.",
    },
    {
      label: "Exploring",
      title: "Django REST Framework · PostgreSQL · Docker",
      detail:
        "Studying backend request lifecycles, Redis queues, Celery workers, and reproducible container environments through focused experiments.",
    },
    {
      label: "Open To",
      title: "Internships & thoughtful collaborations",
      detail:
        "Student developer internships, engineering mentorship, open-source learning, and constructive feedback on my projects.",
    },
  ],
  uses: [
    {
      name: "Visual Studio Code",
      category: "Editor",
      detail:
        "Primary code editor for TypeScript, Python, MDX notes, and navigating repository structure cleanly.",
    },
    {
      name: "Git & GitHub",
      category: "Version Control",
      detail:
        "Daily version control, branch discipline, and public project hosting for Learning_Hub and this portfolio.",
    },
    {
      name: "Next.js, TypeScript & Tailwind CSS",
      category: "Workflow",
      detail:
        "Powering this portfolio with static export output, centralized typed config, GSAP parallax, Lenis scrolling, and Lucide icons.",
    },
    {
      name: "Vitest & ESLint",
      category: "Testing",
      detail:
        "Automated component tests, assistant logic specs, WCAG/semantic checks, and strict lint gates before shipping changes.",
    },
    {
      name: "Docker & GitHub Actions",
      category: "DevOps",
      detail:
        "Documented in the LearningHub repository for reproducible backend containers and automated CI verification.",
    },
    {
      name: "Chromium DevTools",
      category: "Runtime",
      detail:
        "Inspecting mobile layouts, console cleanliness, keyboard focus order, contrast ratios, and animation fluidity.",
    },
  ],
  notes: [
    {
      id: "note-learninghub-calm-ux",
      tag: "Product Note",
      title: "What building LearningHub taught me about calm UX",
      body: "An educational platform fails when lessons, practice exercises, and tutor guidance feel like separate disconnected tools. Mapping the learner's path before writing UI code makes navigation calmer and state simpler to maintain.",
      relatedBlogSlug: "what-i-learned-building-learninghub",
    },
    {
      id: "note-backend-separation",
      tag: "Backend Note",
      title: "Why REST APIs, caches, and task workers split responsibilities",
      body: "In LearningHub's repository stack, Django REST Framework handles validation and core business rules, PostgreSQL owns durable records, Redis accelerates short-lived state and messaging, and Celery keeps slow jobs off the request thread.",
    },
    {
      id: "note-editorial-precision",
      tag: "Design Note",
      title: "Editorial precision vs. noisy visual chrome",
      body: "High-contrast ink on warm paper (#FAF9F6) with subtle 1px hairlines and one terracotta accent (#D94E34) lets real projects and typography breathe without relying on heavy blur or synthetic glow.",
      relatedBlogSlug: "why-editorial-design-for-developer-portfolio",
    },
    {
      id: "note-honest-docs",
      tag: "Engineering Note",
      title: "Writing honest documentation first",
      body: "Separating implemented features from in-progress and planned items forces clarity. Every metric or stack item on this site maps strictly to verifiable files or documented repository configuration.",
      relatedBlogSlug: "how-i-structure-learning-projects",
    },
  ],
  contactFaq: [
    {
      question: "How does sending a message from this site work?",
      answer:
        "This portfolio runs statically without a private backend database. Submitting the inquiry form opens a pre-filled email draft directly in your email client addressed to pritamgamingxyz@gmail.com, and optionally lets you save drafts locally in your browser.",
    },
    {
      question: "What kind of opportunities or projects is Pritam looking for?",
      answer:
        "Student developer internships, learning-oriented software engineering collaborations, web application prototypes, and constructive feedback on LearningHub or open-source experiments.",
    },
    {
      question: "Which technologies are actively used vs. documented in LearningHub?",
      answer:
        "This site is built and verified with TypeScript, React 19, Next.js 16, Tailwind CSS, GSAP, Lenis, Framer Motion, and Vitest. LearningHub's repository documents Flutter/Dart, Django REST Framework, PostgreSQL, Redis, Celery, Django Channels, Docker, and GitHub Actions.",
    },
    {
      question: "Are the 'Upcoming / Planned' project cards real shipped projects?",
      answer:
        "No — upcoming experiment/product slots are clearly labeled 'Planned' or 'Experiment' in the repository config until real inspected code exists. Nothing here is fabricated.",
    },
  ],
  /**
   * Colophon describing the portfolio's design and engineering decisions.
   */
  colophon: {
    summary:
      "Designed and engineered as a warm, light-first editorial portfolio in Next.js 16 App Router. All personal data, projects, and résumé entries live in a single typed configuration without fabricating metrics or history.",
    stack: [
      {
        layer: "Framework",
        choice: "Next.js 16 (App Router) + React 19",
        rationale: "Server Components by default with clean static export support.",
      },
      {
        layer: "Language",
        choice: "TypeScript (strict)",
        rationale: "Centralized portfolio schema with compile-time safety across every route.",
      },
      {
        layer: "Styling",
        choice: "Tailwind CSS v4 + CSS custom properties",
        rationale: "Warm editorial palette (#F7F5F0 paper, #D95B32 terracotta accent) with print A4 rules.",
      },
      {
        layer: "Typography",
        choice: "Plus Jakarta Sans & JetBrains Mono",
        rationale: "Crisp geometric sans headings paired with technical monospace labels and URLs.",
      },
      {
        layer: "Interaction",
        choice: "GSAP ScrollTrigger, Lenis, Framer Motion, cmdk",
        rationale: "Choreographed interactive sculpture parallax, smooth wheel ticker sync, cmdk palette, and optional Web Audio ticks.",
      },
    ],
    palette: [
      { name: "Warm Paper", hex: "#FAF9F6", role: "Primary canvas background" },
      { name: "Pure Cream", hex: "#FFFFFF", role: "Cards, panels, drawers" },
      { name: "Deep Ink", hex: "#141311", role: "Primary typography" },
      { name: "Warm Stone", hex: "#68635C", role: "Secondary & metadata copy" },
      { name: "Hairline Sand", hex: "rgba(0,0,0,0.08)", role: "Subtle 1px borders & dividers" },
      { name: "Terracotta", hex: "#D94E34", role: "Interactive accent" },
      { name: "Soft Blush", hex: "#F9EAE5", role: "Accent surface tint" },
      { name: "Midnight Ink", hex: "#0B0C10", role: "High-contrast dark mode canvas" },
    ],
    architectureRules: [
      "Light editorial theme by default with an optional high-contrast theme toggle.",
      "Text and primary navigation live directly in server-rendered HTML — never blocked by intro animations.",
      "No backend or database required; zero API keys or secrets exposed in browser code.",
      "Games and interactive overlays stay isolated from core portfolio routes.",
    ],
  },
  /**
   * Testimonials. Placeholder entries are marked `visible: false` so they are
   * never rendered until real, verified recommendations are added.
   */
  testimonials: [
    {
      id: "testimonial-1",
      name: "Example Collaborator",
      role: "Software Developer",
      company: "Tech Company",
      content:
        "This is a placeholder testimonial. Replace with actual recommendations from GitHub collaborators, project teammates, or instructors. Keep testimonials honest and verifiable.",
      relationship: "Collaborated on open source project",
      date: "2024-11",
      visible: false,
    },
    {
      id: "testimonial-2",
      name: "Another Reference",
      role: "Student Developer",
      content:
        "Add real testimonials from people who can verify your work ethic, technical skills, or project contributions. LinkedIn recommendations work well here.",
      relationship: "Peer collaboration",
      date: "2024-10",
      visible: false,
    },
  ],
};

/**
 * Fallback project returned when the projects list is empty. All fields use
 * empty defaults so consuming components can render without null checks or
 * non-null assertions.
 */
const FALLBACK_PROJECT: SafeProject = {
  id: "",
  slug: "",
  title: "",
  tagline: "",
  description: "",
  longDescription: "",
  category: "product",
  status: "planned",
  statusLabel: "",
  technologies: [],
  image: "",
  imageAlt: "",
  highlights: { implemented: [], inProgress: [], planned: [] },
  architectureNotes: [],
};

/**
 * Returns the first project, or a safe fallback with empty defaults when no
 * projects exist. Consuming components should use this instead of
 * `portfolio.projects[0]!` to avoid runtime crashes on empty data.
 *
 * @returns A fully-populated project (never undefined).
 */
export function getFeaturedProject(): SafeProject {
  const project = portfolio.projects[0];
  if (!project) return FALLBACK_PROJECT;
  return {
    ...project,
    image: project.image ?? "",
    imageAlt: project.imageAlt ?? "",
  };
}

/**
 * Returns the project matching the given slug, or undefined when no match
 * exists. Consumers must handle the undefined case.
 *
 * @param slug - The project slug to look up.
 * @returns The matching project, or undefined.
 */
export function getProjectById(slug: string): Project | undefined {
  return portfolio.projects.find((project) => project.slug === slug);
}

/**
 * Returns testimonials that have been marked visible. Placeholder entries
 * default to `visible: false` and are excluded until replaced with real
 * recommendations.
 *
 * @returns Only visible testimonials.
 */
export function getVisibleTestimonials(): Testimonial[] {
  return portfolio.testimonials.filter((testimonial) => testimonial.visible !== false);
}

/**
 * Validates required portfolio config fields at build time. Throws if any
 * required field is missing or empty, failing the build before blank values
 * reach the client.
 */
validatePortfolioConfig(portfolio);
