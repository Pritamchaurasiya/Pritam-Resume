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
   * Site identity and editorial copy. EditableField entries are only shown as
   * facts when `confirmed` is true, i.e. the owner has supplied the value.
   */
  identity: {
    fullName: "Pritam Chaurasiya",
    wordmark: "pritam.",
    positioning: "Forward Deployment Engineer",
    manifesto: "I build the parts your customers see and the tools your team uses.",
    heroEyebrow: "FORWARD DEPLOYMENT ENGINEER",
    heroHeadline: "I build websites and web apps with the people who use them.",
    heroSupporting:
      "I work with you to map out a customer journey, build a working preview and put it online.",
    aboutSupporting:
      "I’m Pritam Chaurasiya, a Full Stack Developer in Varanasi, India. I build production web applications for small teams and growing businesses, and work with you from first requirement to deployment.",
    portraitSrc: "/images/pritam-portrait.jpg",
    portraitAlt: "Portrait of Pritam Chaurasiya",
    availabilityLabel: {
      label: "Availability",
      value: "Open to opportunities",
      confirmed: true,
      placeholderNote: "Update in src/data/portfolio.ts when your availability changes.",
    },
    location: {
      label: "Location",
      value: "Varanasi, UP, India",
      confirmed: true,
      placeholderNote: "Update in src/data/portfolio.ts if you move.",
    },
    currentFocus: "Web engineering, full-stack product architecture & practical software design",
    interests: [
      "Web development",
      "Software engineering",
      "Educational technology",
      "Clean user interfaces",
      "Backend systems & APIs",
    ],
    work: {
      title: "Full Stack Developer",
      company: "Shubham Infotech",
      experience: "1+ year production",
      speciality: "Python + PostgreSQL stacks",
    },
  },
  about: {
    headline: "I build production web applications for small teams and growing businesses.",
    paragraphs: [
      "I’m a Full Stack Developer based in Varanasi, India, working at Shubham Infotech as a Software Developer since July 2025. Over the past year I’ve led the development and deployment of 7+ dynamic web applications: MLM platforms, e-commerce stores, NGO portals and student management systems, built on Laravel, MySQL, Python, PostgreSQL and modern frontend stacks.",
      "From API and full-stack development all the way to production deployment on cPanel or Vercel, I work directly with clients, translate business needs into technical features and ship work that real people use.",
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
    headline: "What would you like to build?",
    subtext:
      "For a website quote, share your requirements and budget. For a quick question or a collaboration, send me a message.",
  },
  /**
   * Education entries supplied by the owner. `institution` stays empty until
   * the college name is added; empty fields are not rendered.
   */
  education: {
    confirmed: true,
    placeholderNotice:
      "Add your institution, program, and academic dates in src/data/portfolio.ts.",
    entries: [
      {
        institution: "",
        program: "BCA",
        period: "2025–26",
        status: "Pursuing",
        notes: "",
      },
    ],
  },
  /**
   * Employment as supplied by the owner, then project and learning work that
   * can be inspected in public repositories.
   */
  experience: {
    summaryNote:
      "Client work at Shubham Infotech, alongside independent projects you can inspect on GitHub.",
    items: [
      {
        role: "Software Developer — Shubham Infotech",
        context: "Client web applications",
        period: "July 2025 – Present",
        type: "employment",
        points: [
          "Led the development and deployment of 7+ dynamic web applications: MLM platforms, e-commerce stores, NGO portals and student management systems.",
          "Built with Laravel, MySQL, Python, PostgreSQL and modern frontend stacks.",
          "Work directly with clients, turn business needs into technical features and deploy to production on cPanel or Vercel.",
        ],
      },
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
   * Production uses NEXT_PUBLIC_RESUME_PDF for the static download.
   */
  resume: {
    pdfUrl: null,
    pdfNote:
      "Download the one-page PDF or print the detailed résumé.",
    professionalSummary:
      "Full Stack Developer in Varanasi, working as a Software Developer at Shubham Infotech since July 2025. I build and deploy web applications with Laravel, MySQL, Python and PostgreSQL, work directly with clients and turn business needs into features people use.",
    skills: {
      languages: ["TypeScript", "JavaScript ES6+", "Python", "Dart", "HTML5 & CSS3", "SQL"],
      frontend: ["Next.js (App Router)", "React", "Tailwind CSS", "Bootstrap", "GSAP", "AOS", "Flutter", "Responsive & Accessible UI"],
      backendAndData: [
        "Django & Django REST Framework",
        "Laravel",
        "Flask",
        "PostgreSQL",
        "MySQL",
        "Django Channels",
        "Redis & Celery",
        "REST APIs",
        "MVC architecture",
      ],
      toolingAndDevops: ["Git & GitHub", "GitHub Actions", "Docker", "Cloudflare", "Vercel", "Render", "Neon", "AWS S3", "cPanel", "Postman", "XAMPP", "HeidiSQL"],
      currentlyDeepening: [
        "Strict TypeScript patterns",
        "WCAG 2.2 AA accessibility",
        "Automated testing & Core Web Vitals",
      ],
    },
    certifications: ["NIELIT O-Level (Grade C)"],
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
   * The three practice areas shown on the home page.
   */
  capabilitiesIntro: {
    title: "Three practice areas, each treated as an engineering discipline.",
    intro: "From data integrity to polished UI to repeatable shipping — every product I build touches all three.",
  },
  capabilities: [
    {
      number: "01",
      title: "Backend & Database",
      summary:
        "Production-grade server logic with clean architecture, optimized queries, and rock-solid data integrity. Built for real user load, not just demos.",
      projectStack: ["Python", "Django", "Laravel", "Flask", "PostgreSQL", "MySQL", "Redis", "Celery", "Django Channels", "REST APIs", "MVC Architecture"],
      personalFocus: ["REST API design", "Auth & session modeling", "Data validation"],
    },
    {
      number: "02",
      title: "Frontend & UI",
      summary:
        "Responsive, accessible interfaces with calm typography and considered motion. Tailwind-first workflows with hand-tuned CSS where it matters.",
      projectStack: ["HTML5", "CSS3", "JavaScript ES6+", "TypeScript", "React", "Next.js", "Tailwind CSS", "Bootstrap", "GSAP", "AOS Animation", "Flutter"],
      personalFocus: ["Semantic HTML", "Accessible components", "Responsive CSS"],
    },
    {
      number: "03",
      title: "DevOps & Deployment",
      summary:
        "Version control, hosting, and shipping pipelines that don’t get in the way. From local development to production, every step is reproducible.",
      projectStack: ["Git & GitHub", "GitHub Actions", "Docker", "Vercel", "Cloudflare", "Render", "Neon", "cPanel", "AWS S3", "XAMPP", "HeidiSQL", "Postman"],
      personalFocus: ["Version control", "Browser DevTools", "Automated checks"],
    },
  ],
  /**
   * The full toolbox shown on the About page.
   */
  stack: {
    title: "Tools chosen for durability, not fashion.",
    intro: "What I reach for across client work and my own projects.",
    groups: [
      {
        file: "backend.config",
        title: "Backend",
        items: [
          { name: "Python", tag: "language" },
          { name: "Django / DRF", tag: "framework" },
          { name: "PostgreSQL", tag: "database" },
          { name: "Laravel", tag: "framework" },
          { name: "Flask / MySQL", tag: "secondary-stack" },
          { name: "Celery / Redis", tag: "background-jobs" },
          { name: "Django Channels", tag: "realtime" },
          { name: "pytest / JWT", tag: "testing-&-auth" },
          { name: "SQL / Indexing", tag: "db-performance" },
          { name: "Migrations / Pooling", tag: "db-ops" },
        ],
      },
      {
        file: "frontend.config",
        title: "Frontend",
        items: [
          { name: "HTML5 / CSS3", tag: "core" },
          { name: "JavaScript ES6+", tag: "language" },
          { name: "TypeScript", tag: "language" },
          { name: "React / Next.js", tag: "framework" },
          { name: "Tailwind CSS", tag: "styling" },
          { name: "Bootstrap", tag: "ui-kit" },
          { name: "GSAP / AOS", tag: "animation" },
          { name: "Flutter / Dart", tag: "mobile" },
        ],
      },
      {
        file: "tools-&-workflow.config",
        title: "Tools & workflow",
        items: [
          { name: "Git / GitHub", tag: "version-control" },
          { name: "VS Code", tag: "editor" },
          { name: "Postman", tag: "api-testing" },
          { name: "Docker", tag: "containerization" },
          { name: "pip-audit", tag: "security-check" },
          { name: "Vitest / Playwright", tag: "testing" },
          { name: "XAMPP / HeidiSQL", tag: "local-dev" },
        ],
      },
      {
        file: "deployment.config",
        title: "Deployment",
        items: [
          { name: "Vercel", tag: "frontend-host" },
          { name: "Cloudflare", tag: "edge-host" },
          { name: "Render", tag: "backend-host" },
          { name: "Neon", tag: "serverless-db" },
          { name: "AWS S3", tag: "storage" },
          { name: "GitHub Actions", tag: "ci-cd" },
          { name: "cPanel", tag: "shared-hosting" },
        ],
      },
    ],
  },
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
      tagline: "Next.js 16 App Router, Motion, Theme Studio & Interactive CV",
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
        "Motion",
        "CSS Scroll-Driven Animations",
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
        "Server Components render core text into HTML; interactive islands isolate Motion, Web Animations, and overlays cleanly.",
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
    headline: "Before we build anything.",
    subtext:
      "A note on how I’d work with you, from the first conversation to launch.",
    salutation: "Hello,",
    paragraphs: [
      "If we were sitting down to plan your website, my first question would be simple. What did your last customer have to do to reach you?",
      "Imagine someone asking for an appointment. They find your phone number, send a message and wait. You reply with three times. By the time they answer, one of them is gone.",
      "That’s where I’d start. We could put available times on one small page, try a booking on your phone and check what lands in your inbox. You’d get to use it before we decide what else to build.",
      "That’s what forward deployment means in my work. I stay close to the people using the software, from the first sketch to the day it goes live. If there’s a part of your day you’d like to make easier, tell me about it.",
    ],
    signoff: "Thanks for reading,",
    signature: "Pritam Chaurasiya",
    signatureRole: "Forward Deployment Engineer",
    principles: [
      {
        number: "01",
        title: "Start with the customer.",
        detail: "Show me where your last customer got stuck. That’s the first thing we’ll work on.",
      },
      {
        number: "02",
        title: "Make one task work.",
        detail: "We’ll follow a real enquiry from the first tap on your site to the message in your inbox.",
      },
      {
        number: "03",
        title: "Try it on your phone.",
        detail: "Before launch, we’ll check that you can see a booking, change the time and get back to the customer.",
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
      title: "New opportunities & collaborations",
      detail:
        "Website projects, workflow tools, open-source contributions and engineering collaborations.",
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
        "Powering this portfolio with static export output, centralized typed config, Motion micro-interactions, CSS Scroll-Driven Animations, and Lucide icons.",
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
      relatedBlogSlug: "building-learninghub",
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
      body: "High-contrast ink on warm paper (#FAF9F6) with subtle 1px hairlines and one terracotta accent (#BB3D26) lets real projects and typography breathe without relying on heavy blur or synthetic glow.",
    },
    {
      id: "note-honest-docs",
      tag: "Engineering Note",
      title: "Writing honest documentation first",
      body: "Separating implemented features from in-progress and planned items forces clarity. Every metric or stack item on this site maps strictly to verifiable files or documented repository configuration.",
    },
  ],
  contactFaq: [
    {
      question: "How does sending a message from this site work?",
      answer:
        "Choose Send inquiry to submit your message here. A reference number confirms receipt. If an email draft opens instead, review it and press Send in your email app. You can also save a draft on this device.",
    },
    {
      question: "What kind of opportunities or projects is Pritam looking for?",
      answer:
        "Website builds, redesigns, booking and enquiry tools, and feedback on LearningHub.",
    },
    {
      question: "Which technologies are actively used vs. documented in LearningHub?",
      answer:
        "This site is built and verified with TypeScript, React 19, Next.js 16, Tailwind CSS v4, Motion, CSS Scroll-Driven Animations, Web Animations API, Vitest, and Playwright, paired with a Django 5 + DRF backend. LearningHub's repository documents Flutter/Dart, Django REST Framework, PostgreSQL, Redis, Celery, Django Channels, Docker, and GitHub Actions.",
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
        rationale: "Warm editorial palette (#FAF9F6 paper, #BB3D26 terracotta accent) with print A4 rules.",
      },
      {
        layer: "Typography",
        choice: "Plus Jakarta Sans & JetBrains Mono",
        rationale: "Crisp geometric sans headings paired with technical monospace labels and URLs.",
      },
      {
        layer: "Interaction",
        choice: "Motion (LazyMotion), CSS Scroll-Driven Animations, Web Animations API, cmdk",
        rationale: "Async-loaded Motion primitives for shared-element transitions, native CSS/WAAPI motion respecting reduced-motion preferences, cmdk palette, and optional Web Audio ticks.",
      },
    ],
    palette: [
      { name: "Warm Paper", hex: "#FAF9F6", role: "Primary canvas background" },
      { name: "Pure Cream", hex: "#FFFFFF", role: "Cards, panels, drawers" },
      { name: "Deep Ink", hex: "#141311", role: "Primary typography" },
      { name: "Warm Stone", hex: "#68635C", role: "Secondary & metadata copy" },
      { name: "Hairline Sand", hex: "rgba(0,0,0,0.08)", role: "Subtle 1px borders & dividers" },
      { name: "Terracotta", hex: "#BB3D26", role: "Interactive accent" },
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
