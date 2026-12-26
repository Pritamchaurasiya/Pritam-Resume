# Security Policy

## Reporting a Vulnerability
If you discover a security issue in `Pritam-Resume` (frontend or Django API), please report it privately via email at **pritamgamingxyz@gmail.com** rather than opening a public issue. Include reproduction steps, affected URL or file path, and potential impact.

## Active Security Controls
- **Frontend (`Portfolio/public/_headers`)**: strict `Content-Security-Policy` (scoped hosts only, `object-src 'none'`, `frame-ancestors 'none'`), `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Embedder-Policy: require-corp`, `Cross-Origin-Resource-Policy: same-origin`, and `Permissions-Policy`.
- **Backend (`backend/`)**:
  - Django `SecurityMiddleware`, `XFrameOptionsMiddleware`, custom `SecurityHeadersMiddleware`, and `django-axes` brute-force lockout (`5` attempts / `15 min`).
  - Channels WebSocket origin enforcement via `OriginValidator` allowing only exact `CORS_ALLOWED_ORIGINS` and same-host origins (no wildcards; missing `Origin` rejected).
  - Public SVG QR endpoint explicitly sets `Cross-Origin-Resource-Policy: cross-origin` to interoperate safely with `COEP: require-corp`.
  - Production settings fail closed if `DJANGO_SECRET_KEY` or `ALLOWED_HOSTS` are missing or insecure.
  - Rate limiting via DRF scoped throttles and idempotency keys on score/inquiry submissions.
  - Privacy-preserving visitor hashing (`ANALYTICS_SALT`); raw visitor IP addresses are not stored in analytics models.
- **CI/CD (`.github/workflows/`)**: least-privilege `permissions: contents: read`, `npm audit --omit=dev --audit-level=high`, isolated Newman API contract tests, automated live smoke monitoring, and weekly Dependabot updates.
