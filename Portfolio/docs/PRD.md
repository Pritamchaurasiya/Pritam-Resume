# Product Requirements Document (PRD) — Pritam Chaurasiya Portfolio & Résumé

## 1. Idea & Problem Statement (Step 1)
Student developers often rely on either generic dark templates or overstated claims that fail technical scrutiny. **Pritam-Resume (`pritam.`)** solves this with a calm, warm editorial developer portfolio and printable A4 online résumé that pairs strong engineering craft with complete factual honesty.

## 2. Research & Benchmarks (Step 2)
- Inspected modern engineering portfolios (editorial typography, Command-K navigation, minimal technical spec panels, clean colophon documentation).
- Cross-checked featured project claims directly against `https://github.com/Pritamchaurasiya/Learning_Hub` and `https://learninghub-385.pages.dev` so implemented, in-progress, and planned items are clearly separated.

## 3. Target Audience (Step 3)
1. **Recruiters & Hiring Managers**: Need fast scanning of skills, projects, and a printable A4 résumé (`/resume/`) plus immediate contact links (`/contact/`).
2. **Engineering Leads & Mentors**: Inspect system architecture (`/work/`), engineering process (`/approach/`), code honesty, and testing discipline.
3. **Fellow Developers & Collaborators**: Explore technical writing (`/blog/`), colophon (`/colophon/`), and interactive experiments (`/games/`).

## 4. Product Requirements (Step 4)
- Warm light editorial aesthetic (`#F7F5F0` paper, `#FFFEFC` surface, `#24211D` ink, `#D95B32` terracotta accent) with optional Charcoal dark toggle.
- Multi-route App Router architecture: `/`, `/work/`, `/blog/`, `/about/`, `/approach/`, `/resume/`, `/contact/`, `/colophon/`, `/games/`.
- Centralized typed config (`src/data/portfolio.ts`) with editable placeholders for unconfirmed location, education, and PDF résumé.
- Keyboard-first UX: Command Palette (`Ctrl/Cmd + K`), Portfolio Guide (`N`, English & Hinglish), Escape dismissal, and accessible mobile drawer.
- Zero fabricated work experience, client testimonials, or inflated project metrics.
