# Pritam-Resume

Full-stack developer portfolio, interactive online résumé, standalone HTML bundle, and Django 5 backend for **Pritam Chaurasiya** (`pritam.`).

## Repository Structure

- [`Portfolio/`](./Portfolio) — Frontend web app & interactive A4 online résumé built with **Next.js 16 (App Router)**, **React 19**, **TypeScript (`strict`)**, **Tailwind CSS v4**, **GSAP + ScrollTrigger**, **Lenis**, **Framer Motion**, and **Vitest / Playwright**.
- [`backend/`](./backend) — **Django 5.0 + DRF + Daphne ASGI + Celery** backend powering `/api/v1/resume/`, ReportLab vector A4 PDF generation, contact inquiries, newsletter opt-in, blog sync/search/comments, arcade leaderboards, grounded bilingual Portfolio Guide, and Web Vitals telemetry.
- [`index/imp.html`](./index/imp.html) — Preserved standalone HTML bundle alongside the unified Next.js application.
- [`docker-compose.yml`](./docker-compose.yml) — Local/production container composition for PostgreSQL 16, Redis 7, Django ASGI, and Celery worker.

## Quick Start

### Frontend (`Portfolio/`)

```bash
cd Portfolio
npm ci
npm run dev      # http://localhost:3000
npm run verify   # typecheck + eslint + vitest + next build (static export -> out/)
```

### Backend (`backend/`)

```bash
cd backend
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py seed_portfolio
python manage.py sync_blog_posts
ruff check .
pytest -q
daphne -b 127.0.0.1 -p 8000 config.asgi:application
```

> Environment templates live in [`Portfolio/.env.local.example`](./Portfolio/.env.local.example) and [`backend/.env.example`](./backend/.env.example). Local secrets and SQLite databases are gitignored.
