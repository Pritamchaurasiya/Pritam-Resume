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

### Client inbox

Both contact forms save to Postgres first. Set `INQUIRY_MAIL_PROVIDER=formsubmit` and `NOTIFY_EMAIL` to the activated recipient on Render. The verified form URL is the public portfolio contact page. No SMTP credentials are used. Only new submissions generate mail. Legacy entries stay private in the dashboard. An accepted notification records provider acceptance. Check the mailbox before using **Check email → Retry email** for a timeout.

The portfolio footer opens `/dashboard/`. A signed-in user needs view and change permissions for both inquiry models. A new owner gets those four permissions only. Setup requires a random single-use invitation. Keep its SHA-256 digest and expiration in `inquiries_inboxinvite` and share the original only with the owner in the URL fragment of `/dashboard/setup/`. The invitation cannot reset an existing account. Keep links and passwords out of Git.

Run the read-only Postman smoke checks with `newman run postman/inbox.postman_collection.json`. The Django tests use in-memory email and mocked delivery for private data and retry cases.

If the server cannot connect or the mail service explicitly declines the initial submission, the original browser can submit the copy through the provider’s AJAX form. The signed receipt expires after three minutes and can only update that attempt. Browser-reported acceptance is labelled separately. A read timeout is ambiguous and does not cause an automatic resend. When a delivery report is missing, use the **Check email** filter after three minutes.

Open **Find in Gmail** to search all folders for the reference. If the copy arrived, choose **Found in Gmail** to confirm it without another send. Otherwise **Retry email** reserves one attempt for the signed-in owner. With JavaScript, FormSubmit retries use the browser on the private dashboard, including when the provider has declined the hosting server. Only the same public notification fields are submitted. Private notes, CSRF credentials and delivery tickets stay within the application. Check Gmail before trying again if the browser closes before confirmation.

The current portfolio requests `mail_transport=browser` with each new submission. In FormSubmit mode the backend commits the private record and returns a signed ticket immediately, without waiting on an outbound mail request from Render. The portfolio can delegate the one AJAX request to its active service worker, which holds the operation in memory during navigation. Older browsers submit from the page. The worker never caches a submission. API clients without that flag keep the server-first path. Duplicate submissions return the original reference without issuing a new ticket. Check email remains the recovery path for interrupted notifications.

### Private inbox alerts

With the dashboard open in a visible tab, the owner can turn sound on for the current page.
The activity endpoint checks two indexed timestamps every 45 seconds. It requires all inbox
permissions, returns no contact fields and stops polling after sign-out.

WhatsApp alerts default to off. Use **Set up WhatsApp alerts** in the inbox for template
copy and setup steps. Only enable after the receiving owner opts in and accepts any fees.
Set the following in Render, never in the frontend or in version control.

- `WHATSAPP_PHONE_NUMBER_ID` and `WHATSAPP_ACCESS_TOKEN` for a separate Meta business sender
- `WHATSAPP_OWNER_TO` with the receiving number in international digits without a plus sign
- `WHATSAPP_ALERT_TEMPLATE` and `WHATSAPP_TEMPLATE_LANGUAGE` matching the approved two-parameter body
- `WHATSAPP_GRAPH_VERSION` if changing the default Graph API version (v25.0)
- `WHATSAPP_ALERTS_ENABLED=true` to enable new enquiries only

Only the event type and short reference are included. No client data or user-supplied
text is used as a template parameter. Email and owner alerts operate independently.
A bounded executor claims pending alerts after commit. A process restart can interrupt it.
Use **Check WhatsApp** to resume queued or rejected alerts. A timeout or interruption after
claiming may mean Meta received the message. Do not automatically replay uncertain sends.
“Accepted” indicates an API response, not verified receipt. Test with the owner’s phone.
