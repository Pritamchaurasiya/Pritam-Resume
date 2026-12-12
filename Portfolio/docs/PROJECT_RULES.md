# Project Rules & Engineering Standards (Steps 8–9)

## 8. Coding Rules & Standards
1. **Truth & Attribution Rule**: Never fabricate employment history, client names, testimonials, certifications, or unverified metrics. Keep unconfirmed location and education clearly marked editable in `src/data/portfolio.ts`.
2. **TypeScript Strictness**: Zero `any` types; enable `strict` and `noUncheckedIndexedAccess`.
3. **React 19 Purity**: No synchronous `setState` inside `useEffect`, no impure `Date.now()`/`Math.random()` during render; use `useSyncExternalStore` for external storage/preferences.
4. **Accessibility (WCAG 2.2 AA)**: Semantic landmarks (`header`, `nav`, `main`, `footer`), skip-to-content link, visible `:focus-visible` outlines, accessible names on icon buttons, keyboard alternatives for draggable/interactive widgets, `prefers-reduced-motion` honored globally.
5. **Security Rules**: Zero exposed API keys in browser code, `rel="noopener noreferrer"` on external `target="_blank"` links, validated inputs on `ContactForm` (`mailto:` fallback, no fake success message), strict CSP & security headers in `public/_headers`.
6. **Separation of Concerns**: Keep `/games/` arcade lazy-loaded and isolated from core portfolio routes.

## 9. Task Breakdown (Completed)
- Core tokens, typography, and centralized typed data layer
- Shared layout shell (Intro, Sticky Header, Mobile Drawer, Multi-column Footer)
- Interactive overlays (Command Palette, Bilingual Portfolio Guide, Sound Engine)
- All 9 routes (`/`, `/work`, `/blog`, `/about`, `/approach`, `/resume`, `/contact`, `/colophon`, `/games`)
- Static export, security hardening, unit tests, and responsive QA
