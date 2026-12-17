# Pritam Chaurasiya — Editorial Portfolio & Online Résumé

Personal developer portfolio and printable A4 online résumé for **Pritam Chaurasiya** (`pritam.`), built with **Next.js 16 (App Router)**, **React 19**, **TypeScript (`strict`)**, and **Tailwind CSS v4**.

## Routes

- `/` — 2.5D scroll-choreographed intro (`IntroParallaxScene`), Hero, System Reels (`ReelShowcase`), Engineering Proof (`MetricsStrip`), Draggable Work Rail (`WorkCarousel` + `ProjectModal`), Production Approach (`ApproachSection`), Blog, Skills, Journey & Contact
- `/work/` — Interactive **FeaturedCaseStudy** topology & domain explorer, searchable **WorkCatalog** with Cards/Spec Matrix toggle, and animated `ProjectModal`
- `/letter/` — Personal editorial manifesto ("A letter, not a pitch.") and 3 core principles
- `/now/` — Live priorities across product engineering, LearningHub, and open collaborations
- `/notes/` — Collapsible learning notes cross-linked with full essays
- `/blog/` & `/blog/<slug>/` — MDX engineering articles with syntax highlighting and `/feed.xml` RSS 2.0 feed
- `/playground/` — Client-side micro tools (Pomodoro Timer, Unit Converter, WCAG Contrast Checker, JSON Formatter), interactive CLI, and embedded Theme Studio
- `/uses/` — Honest daily development tools and stack setup
- `/about/` — Personal introduction, editable location/education blocks, project experiences, and skills tabs
- `/approach/` — 4-stage methodology + interactive 19-step Idea-to-Iteration engineering workflow
- `/resume/` — Interactive web résumé (scroll-spy section nav, skill spotlight filter, Interactive Web / A4 Paper Preview toggle, Markdown/Text CV copy & A4 browser Print/Save as PDF)
- `/contact/` — Direct `mailto:` composer with optional project scope & timeline options, local browser drafts, verified links, and honest FAQ accordion
- `/colophon/` — Technical architecture, editorial palette swatches, and interactive CLI inspector
- `/games/` — Lazy-loaded 4-game arcade (`Pi Rush`, `Reaction Timer`, `Memory Match`, `Orbit Dodge`)

## Global Keyboard Shortcuts

- `Ctrl/Cmd + K` or `/` — Open Command Palette
- `N` — Open Portfolio Guide (English & Hinglish)
- `G` — Open Games Arcade (`/games/`)
- `T` — Toggle Light Editorial / Dark Charcoal theme
- `Shift + T` — Open Theme Studio (presets, custom accent, radius, contrast & font scale)
- `?` — Show Keyboard Shortcuts dialog
- `Esc` — Close active dialog or drawer

## Editing Personal Information

All identity, education, skills, projects, and résumé fields live in one centralized config file:

- `src/data/portfolio.ts`

Fields intentionally kept editable until confirmed:
- `identity.location` (`confirmed: false`)
- `identity.availabilityLabel` (`confirmed: false`)
- `education` (`confirmed: false`)
- `resume.pdfUrl` (`null` until a verified PDF is placed in `public/resume/`)
- `testimonials` (placeholder entries marked `visible: false` until verified recommendations exist)

## Engineering Docs

- `docs/PRD.md` — Product requirements & target users
- `docs/ARCHITECTURE.md` — Stack, component boundaries, and editorial design tokens
- `docs/PROJECT_RULES.md` — TypeScript, React 19 purity, accessibility, and truth standards
- `docs/SECURITY_AND_QA.md` — Testing, security headers (`public/_headers`), and deployment workflow

## Commands

```bash
npm run dev        # Start local dev server (Turbopack)
npm run typecheck  # Strict TypeScript check
npm run lint       # ESLint check
npm run test       # Run Vitest unit & component tests
npm run build      # Generate static production build in out/
npm run verify     # Run typecheck, lint, test, and build together
```

## Independent Static Deployment

Configured with `output: "export"` and `trailingSlash: true`, producing a standalone static bundle in `out/` with CI verification in `.github/workflows/ci.yml`:
1. Keep this `Portfolio/` directory in its own dedicated repository, separate from `Learning_Hub`.
2. Deploy `out/` via static hosting (e.g., Cloudflare Workers Static Assets or any static host).
3. Automatic publishing (optional): `.github/workflows/deploy.yml` builds and publishes `out/` to Cloudflare Pages on every push to `main`. It stays off until you set it up once in GitHub → Settings → Secrets and variables → Actions:
   - Secrets: `CLOUDFLARE_API_TOKEN` (permission: Cloudflare Pages → Edit) and `CLOUDFLARE_ACCOUNT_ID`.
   - Variables: `CLOUDFLARE_DEPLOY` = `true`, `NEXT_PUBLIC_API_URL` (the backend address; the build is refused without it), and optionally `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_RESUME_PDF`, `CLOUDFLARE_PAGES_PROJECT` (default `pritam-resume`).
   - The Pages project must accept direct uploads. A project connected to Git in the Cloudflare dashboard refuses them. The check after publishing (`scripts/check-live.mjs`) looks at `pritam-resume.pages.dev`.
4. Optional environment variable:
   - `NEXT_PUBLIC_SITE_URL` — canonical production origin for metadata, RSS (`/feed.xml`), `sitemap.xml`, and `robots.txt`.
