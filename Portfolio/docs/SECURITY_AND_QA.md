# Security Review, Code Review, Deployment, Monitoring & Iteration (Steps 12–19)

## 12. Automated Testing & CI
- Run automated tests: `npm run test` (11 test files covering data invariants, assistant logic, terminal CLI UI/helpers, blog parsing, score storage, IntroParallaxScene/ReelShowcase/WorkCarousel/WorkCatalog/ProjectModal, SelectedWorkRail/ProjectDrawer, ContactForm, ResumeActions, Navbar, cmdk CommandPalette, and KeyboardShortcutsDialog).
- Run complete verification pipeline: `npm run verify` (`typecheck`, `lint`, `test`, `build`).
- Run static checks: `npm run typecheck` and `npm run lint`.
- CI workflow configured in `.github/workflows/ci.yml` to run all checks and `npm run build` on push/PR.

## 13. Security Review Checklist
- **Secrets**: Verified zero API keys, tokens, or credentials in `src/` or `public/`.
- **External Links**: All `target="_blank"` anchors include `rel="noopener noreferrer"`.
- **XSS & Sanitization**: User contact input is trimmed, length-bounded, and URL-encoded before composing `mailto:`. JSON-LD uses `JSON.stringify` on static config objects.
- **Storage**: `localStorage` stores only non-sensitive UI preferences (theme, sound toggle, local game high scores).
- **HTTP Security Headers**: Defined in `public/_headers` for Cloudflare Pages (`CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`).

## 14. Code Review Highlights
- Eliminated hydration mismatches by removing render-time `useReducedMotion()` branching and wrapping the app in `<MotionConfig reducedMotion="user">`.
- Fixed Spacebar double-trigger in `ReactionTimerGame` and mismatch timeout leak in `MemoryMatchGame`.
- Made `OrbitDodgeGame` HTML5 Canvas read live CSS theme tokens (`--border`, `--text`, `--accent`).
- Replaced `<img>` tags with `next/image` (`images: { unoptimized: true }`).

## 15–17. Preview & Production Deployment
- Build static export: `npm run build` -> outputs `out/`.
- Deploy independently from `Learning_Hub` as static assets (for example on Cloudflare Workers Static Assets or any static hosting provider):
  - Build command: `npm run build`
  - Output directory: `out`
  - Optional env var: `NEXT_PUBLIC_SITE_URL`

## 18–19. Monitoring & Iteration
- `PerformanceMonitor` (`src/lib/performance.ts`) observes LCP and layout shifts silently without third-party trackers.
- Iterate by updating `src/data/portfolio.ts`, adding MDX articles under `content/blog/`, and re-running `npm run typecheck && npm run lint && npm run test && npm run build`.
