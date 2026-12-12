# Tech Stack, Architecture & Design System (Steps 5–7)

## 5. Chosen Tech Stack
- **Framework**: Next.js 16 (`output: "export"`, `trailingSlash: true`) + React 19
- **Language**: TypeScript 5 (`strict: true`, `noUncheckedIndexedAccess: true`)
- **Styling**: Tailwind CSS v4 + CSS custom properties (`src/app/globals.css`)
- **Typography**: `Plus Jakarta Sans` & `JetBrains Mono` (`next/font/google`)
- **Motion, Smooth Scroll & Search**: `GSAP` + `ScrollTrigger`, `Lenis` (`gsap.ticker` sync), `Framer Motion`, `cmdk`, and `lucide-react`
- **Blog**: MDX files (`content/blog/*.mdx`) parsed with `gray-matter` and rendered via `next-mdx-remote/rsc`
- **Testing**: Vitest (`vitest.config.mts`) + React Testing Library + jsdom

## 6. System Architecture
- **Core Layout & Section Modules (`src/components/`)**:
  - `SmoothScrollProvider.tsx`, `IntroParallaxScene.tsx`, `Navbar.tsx`, `HeroSection.tsx`, `ReelShowcase.tsx`, `MetricsStrip.tsx`, `WorkCarousel.tsx`, `ProjectModal.tsx`, `WorkCatalog.tsx`, `ApproachSection.tsx`, `AIAssistantDrawer.tsx`, `CommandPalette.tsx`, `Footer.tsx`.
- **Static-First Server Components**: All pages prerender cleanly to `out/` with zero required backend or database.
- **Centralized Content Layer**:
  - `src/data/portfolio.ts` — identity, projects, skills, education, resume, approach, colophon, games.
  - `src/data/navigation.ts` — primary & footer navigation.
  - `src/data/assistant.ts` — grounded bilingual (English + Hinglish) local Q&A knowledge base.
  - `src/data/terminal.ts` — interactive portfolio CLI inspector commands and autocomplete.
- **Isolated Client Islands**:
  - Global UI state in `PortfolioProviders` (`useSyncExternalStore` for theme & sound preferences) plus global shortcuts (`Cmd/Ctrl+K`, `/`, `N`, `G`, `T`, `?`, `Esc`).
  - Lenis scroll pause/resume in overlays cleanly without mutating `html`/`body` overflow.
  - `KeyboardShortcutsDialog` overlay and `/colophon/` `DeveloperTerminal` CLI inspector backed by `src/data/terminal.ts`.
  - Lazy-loaded `/games/` arcade via `next/dynamic` (`ssr: false`) so canvas/game code stays out of the main portfolio bundle.
- **Syndication**: Static RSS 2.0 feed exported at `/feed.xml` (`src/app/feed.xml/route.ts`).

## 7. Design System Tokens
- `--bg`: `#FAF9F6` (Warm Paper)
- `--surface`: `#FFFFFF` (Cream Surface)
- `--text`: `#141311` (Deep Ink)
- `--text-secondary`: `#68635C` (Warm Stone)
- `--border`: `rgba(0, 0, 0, 0.08)` (Hairline Border)
- `--accent`: `#D94E34` (Terracotta)
- `--accent-soft`: `#F9EAE5` (Soft Blush)
- `--dark-surface`: `#0B0C10` (Deep Ink Dark Mode)

---

## 8. Complete Project File Structure

```text
C:\Pritam-Resume\Portfolio\
├── .github/workflows/ci.yml    # GitHub Actions (typecheck, lint, test, build)
├── .gitignore
├── AGENTS.md
├── details.txt                 # Original specification & truth rules
├── docs/
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   ├── PROJECT_RULES.md
│   └── SECURITY_AND_QA.md
├── ENHANCEMENTS.md
├── README.md
├── eslint.config.mjs
├── next-env.d.ts
├── next.config.ts              # output: "export", trailingSlash: true, images.unoptimized: true
├── package.json
├── postcss.config.mjs
├── tsconfig.json
├── vitest.config.mts           # Includes setupFiles: ["./src/test/setup.ts"]
├── public/
│   ├── _headers                # CSP & HTTP security headers
│   ├── manifest.json           # PWA manifest synced to #FAF9F6 / #D94E34
│   └── images/
│       ├── learninghub-preview.svg
│       ├── backend-architecture.svg
│       ├── portfolio-system.svg
│       ├── arcade-cli-preview.svg
│       ├── og-cover.svg
│       └── pritam-portrait.jpg
├── content/blog/
│   ├── building-learninghub.mdx
│   └── my-dev-tools.mdx
├── src/
│   ├── mdx-components.tsx      # getMDXComponents & useMDXComponents
│   ├── app/
│   │   ├── layout.tsx          # Plus Jakarta Sans, JetBrains Mono, Providers, Navbar, Footer
│   │   ├── page.tsx            # 2.5D Intro + Hero + Reels + Proof + Carousel + Approach + Blog + Contact
│   │   ├── globals.css         # Design tokens, dark mode, print A4 rules, reduced-motion
│   │   ├── icon.svg            # SVG favicon
│   │   ├── feed.xml/route.ts   # Static RSS 2.0 XML export
│   │   ├── robots.ts
│   │   ├── sitemap.ts
│   │   ├── loading.tsx
│   │   ├── error.tsx
│   │   ├── not-found.tsx
│   │   ├── about/page.tsx
│   │   ├── approach/page.tsx
│   │   ├── blog/page.tsx
│   │   ├── blog/[slug]/page.tsx
│   │   ├── colophon/page.tsx
│   │   ├── contact/page.tsx
│   │   ├── games/page.tsx
│   │   ├── letter/page.tsx
│   │   ├── notes/page.tsx
│   │   ├── now/page.tsx
│   │   ├── playground/page.tsx
│   │   ├── resume/page.tsx
│   │   ├── uses/page.tsx
│   │   └── work/page.tsx
│   ├── components/
│   │   ├── SmoothScrollProvider.tsx
│   │   ├── IntroParallaxScene.tsx
│   │   ├── Navbar.tsx
│   │   ├── HeroSection.tsx
│   │   ├── ReelShowcase.tsx
│   │   ├── MetricsStrip.tsx
│   │   ├── WorkCarousel.tsx
│   │   ├── WorkCatalog.tsx
│   │   ├── ProjectModal.tsx
│   │   ├── ApproachSection.tsx
│   │   ├── AIAssistantDrawer.tsx
│   │   ├── CommandPalette.tsx
│   │   ├── Footer.tsx
│   │   ├── CommandPalette.test.tsx
│   │   ├── CoreInteractions.test.tsx
│   │   ├── PortfolioShowcase.test.tsx
│   │   ├── approach/WorkflowLifecycle.tsx
│   │   ├── colophon/DeveloperTerminal.tsx
│   │   ├── contact/ (ContactForm, ContactFAQ)
│   │   ├── games/ (ArcadeHub, PiRushGame, ReactionTimerGame, MemoryMatchGame, OrbitDodgeGame)
│   │   ├── layout/ (KeyboardShortcutsDialog, KeyboardShortcutsDialog.test.tsx, PageTransition, ScrollProgressBar, ThemeStudioDialog, ThemeStudioPanel, ThemeToggle)
│   │   ├── motion/Reveal.tsx
│   │   ├── newsletter/NewsletterSubscribe.tsx
│   │   ├── notes/NotesAccordion.tsx
│   │   ├── playground/PlaygroundTools.tsx
│   │   ├── projects/ (LearningHubShowcase, SelectedWorkRail, SelectedWorkRail.test.tsx, ProjectDrawer, ProjectDrawer.test.tsx)
│   │   ├── providers/PortfolioProviders.tsx
│   │   ├── resume/ (ResumeActions, ResumeInteractiveExperience)
│   │   ├── skills/SkillsVisualization.tsx
│   │   ├── testimonials/TestimonialsGrid.tsx
│   │   ├── timeline/Timeline.tsx
│   │   └── work/ (FeaturedCaseStudy, WorkUpgrade.test.tsx)
│   ├── data/
│   │   ├── portfolio.ts
│   │   ├── portfolio.test.ts
│   │   ├── assistant.ts
│   │   ├── assistant.test.ts
│   │   ├── terminal.ts
│   │   ├── terminal.test.ts
│   │   ├── themes.ts
│   │   └── navigation.ts
│   ├── lib/
│   │   ├── blog.ts & blog.test.ts
│   │   ├── color.ts & color.test.ts
│   │   ├── scores.ts & scores.test.ts
│   │   ├── analytics.ts
│   │   ├── performance.ts
│   │   ├── seo.ts
│   │   └── sound.ts
│   ├── test/setup.ts
│   └── types/ (blog.ts, portfolio.ts)
└── out/                        # Statically exported routes & assets
```

---

## 9. Routes & Functionality Matrix

| Route | Type | Key Features |
|-------|------|--------------|
| `/` | Server | 2.5D Scroll Intro, Hero, System Reels, Engineering Proof, Work Carousel + Modal, Approach, Blog, Skills, Journey, Updates, Contact |
| `/work/` | Server/Client | Interactive FeaturedCaseStudy system topology, domain app explorer, status audit, searchable WorkCatalog + Spec Matrix & ProjectModal |
| `/letter/` | Server | Editorial personal letter ("A letter, not a pitch."), monogram badge, and core principles |
| `/now/` | Server | Honest current priorities across LearningHub, engineering depth, and open collaborations |
| `/notes/` | Server | Expandable NotesAccordion summaries cross-linked to full `/blog/` essays |
| `/uses/` | Server | Honest daily workflow, IDE, version control, and tooling overview |
| `/playground/` | Server/Client | Pomodoro Timer, Unit Converter, WCAG Contrast Checker, JSON Formatter, Terminal CLI, Theme Studio |
| `/about/` | Server | Editable education/location blocks, verified project experiences, interactive SkillsVisualization tabs |
| `/approach/` | Server | 4-stage methodology + interactive 19-step Idea-to-Iteration WorkflowLifecycle |
| `/resume/` | Server/Client | Scroll-spy section navigator, Interactive Web / A4 Paper Preview toggle, skill spotlight filter, Print/Save as PDF, Copy Text/Markdown CV |
| `/contact/` | Client | Verified email/GitHub/LinkedIn cards, mailto composer with optional scope/drafts, ContactFAQ |
| `/colophon/` | Server | Tech stack table, editorial palette swatches, rules + Interactive DeveloperTerminal CLI |
| `/games/` | Client (lazy) | ArcadeHub with Pi Rush, Reaction Timer, Memory Match, and theme-aware Canvas Orbit Dodge |
| `/blog/` & `/blog/[slug]/` | SSG | MDX articles rendered with `getMDXComponents()` + static `/feed.xml` RSS export |

---

## 10. Verification Summary

- **TypeScript (`npm run typecheck`)**: Strict checking via `tsc --noEmit`
- **ESLint (`npm run lint`)**: Next.js Core Web Vitals + TypeScript + React 19 rules
- **Automated Tests (`npm run test`)**: Covers config validation, WCAG color math, assistant EN/Hinglish routing, terminal CLI, blog parsing, score storage, keyboard shortcuts, `cmdk` Command Palette, Theme Studio, Playground tools, Pi Rush, Notes, Contact FAQ/Form, and core interactive components.
- **CI Pipeline**: Automated via `.github/workflows/ci.yml` on Node 24
