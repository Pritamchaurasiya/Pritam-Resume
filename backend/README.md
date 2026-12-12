# Pritam Resume — Ultra-Fast Python Django 5 Backend

Modular, production-ready Django 5.0 + DRF + Daphne ASGI backend powering **Pritam Chaurasiya's** online A4 résumé, portfolio CMS, contact & newsletter engine, blog search/engagement, 4-game arcade leaderboards, grounded bilingual Portfolio Guide, and privacy-first Web Vitals telemetry.

## Key Capabilities & Performance Engineering

- **Ultra-Fast Runtime**: `ujson` C-extension DRF renderer/parser, SQLite `WAL` mode tuning (`journal_mode=WAL`, `synchronous=NORMAL`, `mmap_size=256MB`, `temp_store=MEMORY`), PostgreSQL connection pooling (`CONN_MAX_AGE=600`), O(1) versioned cache invalidation (`LocMemCache` locally / `django-redis` in prod), `ETag` (`304 Not Modified`), `GZip`, WhiteNoise static caching, and `Server-Timing` latency headers.
- **Dynamic A4 Vector PDF & Exports**:
  - `GET /api/v1/resume/` — Cached structured résumé JSON
  - `GET /api/v1/resume/pdf/` — Cached ReportLab A4 vector PDF (`?download=1` attachment)
  - `GET /api/v1/resume/txt/` — Plain-text ATS CV
  - `GET /api/v1/resume/json-resume/` — Standard `jsonresume.org` v1 export
  - `GET /resume/live/` — Responsive, print-optimized server-rendered HTML résumé
- **Contact, Newsletter & Spam Protection**:
  - `POST /api/v1/contact/inquiries/` — Idempotency key support, honeypot filtering, DRF rate throttling, Celery/eager notifications
  - `POST /api/v1/newsletter/subscribe/` — Double opt-in & unsubscribe flow
- **Blog Sync, Search & Engagement**:
  - `python manage.py sync_blog_posts` syncs `../Portfolio/content/blog/*.mdx`
  - `GET /api/v1/blog/posts/?q=...&tag=...`, `/view/` (deduped), `/react/`, `/comments/` (moderated), `/api/v1/blog/feed.xml`
- **4-Game Arcade Leaderboards & Daily Challenge**:
  - `GET /api/v1/games/daily-seed/`, `GET /api/v1/games/<game_id>/leaderboard/`, `POST /api/v1/games/scores/` (anti-cheat bounds + idempotency)
- **Grounded Bilingual Portfolio Guide**:
  - `POST /api/v1/assistant/ask/` — Instant English & Hinglish DB-grounded Q&A (with optional Gemini grounded synthesis when `ENABLE_GEMINI_ASSISTANT=True` + `GEMINI_API_KEY` set)
- **Observability & Security**:
  - `/healthz/`, `/readyz/`, `/api/docs/` (Swagger UI), `/api/redoc/`, `/ops/` (staff dashboard), `/metrics` (Prometheus), `django-axes` lockout protection, SimpleJWT `/api/v1/auth/token/`.

## Quick Start (Windows PowerShell)

```powershell
cd C:\Pritam-Resume\backend
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py seed_portfolio
python manage.py sync_blog_posts
python manage.py collectstatic --noinput
daphne -b 127.0.0.1 -p 8000 config.asgi:application
```

## Verification

```powershell
cd C:\Pritam-Resume\backend
ruff check .
python manage.py check
pytest -v --cov=apps --cov-report=term-missing
```
