"""Idempotently seed Resume & Portfolio CMS models with verified Portfolio data."""

from __future__ import annotations

from django.core.management.base import BaseCommand
from django.db import transaction

from apps.resume_profile.models import (
    ApproachStep,
    Capability,
    EducationEntry,
    ExperienceItem,
    FaqItem,
    LearningNote,
    NowItem,
    Principle,
    ProfileConfig,
    Project,
    SkillGroup,
    Testimonial,
    UseItem,
)


class Command(BaseCommand):
    help = "Seed database with verified portfolio and résumé configuration from Portfolio/src/data/portfolio.ts"

    @transaction.atomic
    def handle(self, *args, **options) -> None:
        profile, _ = ProfileConfig.objects.update_or_create(
            slug="pritam-primary",
            defaults={
                "is_active": True,
                "site_url": "https://pritam-portfolio.pages.dev",
                "resume_version": "2026.1",
                "full_name": "Pritam Chaurasiya",
                "wordmark": "pritam.",
                "positioning": "Student Developer · Web & Software Projects",
                "manifesto": "Building useful products. Learning deeply. Shipping with purpose.",
                "hero_eyebrow": "STUDENT DEVELOPER / PRODUCT BUILDER",
                "hero_headline": "I turn ideas into useful digital products.",
                "hero_supporting": (
                    "I'm Pritam Chaurasiya. I explore software development, build web applications "
                    "and work towards creating products that solve practical problems."
                ),
                "about_supporting": (
                    "I'm Pritam Chaurasiya, a student developer exploring web technologies, software "
                    "engineering and practical product development. I enjoy learning how products work, "
                    "building real applications and improving them through iteration."
                ),
                "portrait_src": "/images/pritam-portrait.jpg",
                "portrait_alt": "Portrait of Pritam Chaurasiya",
                "current_focus": "Web engineering, full-stack product architecture & practical software design",
                "interests": [
                    "Web development",
                    "Software engineering",
                    "Educational technology",
                    "Clean user interfaces",
                    "Backend systems & APIs",
                ],
                "availability_value": "Open to student collaborations & entry-level learning opportunities (editable)",
                "availability_confirmed": False,
                "availability_note": (
                    "Confirm your availability status before publishing a recruiting badge."
                ),
                "location_value": "To be confirmed (editable)",
                "location_confirmed": False,
                "location_note": "Add your confirmed city or region when ready to publish.",
                "email": "pritamgamingxyz@gmail.com",
                "github_url": "https://github.com/Pritamchaurasiya",
                "github_handle": "github.com/Pritamchaurasiya",
                "linkedin_url": "https://www.linkedin.com/in/pritam-chaurasiya-261a13367",
                "linkedin_label": "linkedin.com/in/pritam-chaurasiya-261a13367",
                "contact_headline": "Have an idea? Let's build something meaningful.",
                "contact_subtext": (
                    "Reach out via the inquiry form, email directly, or connect via GitHub and LinkedIn."
                ),
                "education_confirmed": False,
                "education_notice": (
                    "Editable education section — add confirmed institution, program, and academic dates in Django Admin or config."
                ),
                "experience_summary_note": (
                    "Verified project work and self-directed engineering practice — no invented employment, client contracts, or inflated timelines."
                ),
                "professional_summary": (
                    "Student developer exploring full-stack web engineering, cross-platform interfaces, "
                    "and practical software products. Focused on clear architecture, honest documentation "
                    "of real capabilities, and steady improvement through hands-on building."
                ),
                "pdf_note": (
                    "Download a dynamically generated A4 PDF résumé or use Print / Save as PDF."
                ),
                "certifications_note": "No unverified certifications listed. Add confirmed certificates when available.",
                "achievements_note": "No fabricated awards or metrics listed. Add confirmed milestones when available.",
                "colophon_summary": (
                    "Designed and engineered as a warm, light-first editorial portfolio in Next.js 16 App Router "
                    "paired with an ultra-fast Python Django 5 + DRF backend."
                ),
                "colophon_rules": [
                    "Light editorial theme by default with an optional high-contrast theme toggle.",
                    "Text and primary navigation live directly in server-rendered HTML — never blocked by intro animations.",
                    "Strict truth & attribution discipline across API responses, PDF exports, and AI guide answers.",
                    "Games and interactive overlays stay isolated from core portfolio routes.",
                ],
            },
        )

        # Replace child collections cleanly for idempotent re-seeding
        profile.education_entries.all().delete()
        EducationEntry.objects.create(
            profile=profile,
            institution="[Institution name — editable]",
            program="[Degree / academic program — editable]",
            period="[Session dates — editable]",
            status="Placeholder pending confirmation",
            notes=(
                "Focusing independently on software engineering fundamentals, web development, "
                "data structures, and full-stack product building."
            ),
            confirmed=False,
            sort_order=1,
        )

        profile.experience_items.all().delete()
        ExperienceItem.objects.bulk_create(
            [
                ExperienceItem(
                    profile=profile,
                    role="Creator & Developer — LearningHub",
                    context="Independent Project (github.com/Pritamchaurasiya/Learning_Hub)",
                    period="Active / Ongoing",
                    entry_type=ExperienceItem.EntryType.PROJECT,
                    points=[
                        "Designing and building an e-learning platform exploring structured courses, interactive ebooks, assessments, and AI-assisted tutoring.",
                        "Working across a Django REST Framework backend (modular domain apps for users, courses, ebooks, tests, and AI tutor) and Flutter / React web interfaces.",
                        "Deployed a public web preview on Cloudflare Pages (learninghub-385.pages.dev) with container and CI configuration in the repository.",
                    ],
                    sort_order=1,
                ),
                ExperienceItem(
                    profile=profile,
                    role="Self-Directed Web & Software Engineering Practice",
                    context="Independent Learning & Portfolio Systems",
                    period="Ongoing",
                    entry_type=ExperienceItem.EntryType.LEARNING,
                    points=[
                        "Building accessible, responsive web interfaces using Next.js App Router, React, TypeScript, and Tailwind CSS.",
                        "Practicing API design, relational data modeling with PostgreSQL/SQLite WAL, background task queues with Celery/Redis, and automated verification.",
                    ],
                    sort_order=2,
                ),
            ]
        )

        profile.skill_groups.all().delete()
        SkillGroup.objects.bulk_create(
            [
                SkillGroup(
                    profile=profile,
                    key=SkillGroup.CategoryKey.LANGUAGES,
                    label="Languages",
                    items=["TypeScript", "JavaScript", "Python", "Dart", "HTML5 & CSS3", "SQL"],
                    sort_order=1,
                ),
                SkillGroup(
                    profile=profile,
                    key=SkillGroup.CategoryKey.FRONTEND,
                    label="Frontend",
                    items=["Next.js (App Router)", "React", "Tailwind CSS", "Flutter", "Responsive & Accessible UI"],
                    sort_order=2,
                ),
                SkillGroup(
                    profile=profile,
                    key=SkillGroup.CategoryKey.BACKEND_DATA,
                    label="Backend & Data",
                    items=[
                        "Django & Django REST Framework (project stack)",
                        "Django Channels (project stack)",
                        "PostgreSQL & SQLite WAL (project stack)",
                        "Redis & Celery (project stack)",
                    ],
                    sort_order=3,
                ),
                SkillGroup(
                    profile=profile,
                    key=SkillGroup.CategoryKey.TOOLING,
                    label="Tooling & DevOps",
                    items=["Git & GitHub", "Docker (project config)", "GitHub Actions (CI config)", "Cloudflare Pages"],
                    sort_order=4,
                ),
                SkillGroup(
                    profile=profile,
                    key=SkillGroup.CategoryKey.DEEPENING,
                    label="Currently Deepening",
                    items=[
                        "Strict TypeScript & Python typing",
                        "WCAG 2.2 AA accessibility",
                        "Automated testing & Core Web Vitals",
                    ],
                    sort_order=5,
                ),
            ]
        )

        projects_seed = [
            {
                "slug": "learninghub",
                "title": "LearningHub",
                "tagline": "E-learning platform & AI-assisted study workspace",
                "description": (
                    "An e-learning platform project exploring structured learning experiences, "
                    "AI-assisted tutoring and interactive educational tools."
                ),
                "long_description": (
                    "LearningHub is an ongoing full-stack e-learning exploration spanning structured courses, "
                    "interactive ebooks, assessments, and AI-assisted tutoring. The repository combines a modular "
                    "Django REST Framework backend with Flutter and React web interfaces and a live Cloudflare Pages preview."
                ),
                "category": Project.Category.PRODUCT,
                "status": Project.Status.IN_PROGRESS,
                "status_label": "In progress — verified from repository",
                "technologies": [
                    "Flutter / Dart",
                    "Django REST Framework",
                    "PostgreSQL",
                    "Redis",
                    "Celery",
                    "Django Channels",
                    "Docker",
                    "GitHub Actions",
                ],
                "implemented": [
                    "Modular Django backend apps (users, courses, ebooks, tests_engine, ai_tutor, gamification, problems, social, ecommerce)",
                    "Public web demo deployed on Cloudflare Pages (learninghub-385.pages.dev)",
                    "Docker Compose, Nginx, and GitHub Actions CI configuration present in repository",
                    "Flutter client workspace and React + TypeScript frontend modules",
                ],
                "in_progress": [
                    "End-to-end integration and stabilization across frontend and backend modules",
                    "Refining AI-assisted tutoring and interactive study flows",
                    "Consolidating legacy vs canonical modules inside the repository",
                ],
                "planned": [
                    "Comprehensive automated test coverage across all API endpoints",
                    "Accessibility and performance audit of the production web client",
                    "Production release hardening and user feedback loop",
                ],
                "architecture_notes": [
                    "Backend organized into domain-specific Django apps under django_backend/apps/ with DRF, SimpleJWT, Channels, and Celery.",
                    "Database & caching layer designed around PostgreSQL and Redis, with SQLite/in-memory fallbacks for local development.",
                    "Repository includes both a Flutter desktop/web client and a React + Vite TypeScript web workspace.",
                ],
                "live_url": "https://learninghub-385.pages.dev",
                "github_url": "https://github.com/Pritamchaurasiya/Learning_Hub",
                "image": "/images/learninghub-preview.svg",
                "image_alt": "Editorial interface preview for LearningHub platform",
                "is_featured": True,
                "sort_order": 1,
            },
            {
                "slug": "learninghub-backend",
                "title": "LearningHub API & Async Core",
                "tagline": "Modular Django REST, Postgres & Celery workspace",
                "description": (
                    "Domain-isolated Django backend powering courses, ebook progress, assessments, "
                    "and contextual AI study tutoring."
                ),
                "long_description": (
                    "Organized under django_backend/apps/ inside Learning_Hub, the backend cleanly separates identity, "
                    "curriculum delivery, assessment attempts, and real-time study sessions with Docker Compose and CI definitions."
                ),
                "category": Project.Category.OPEN_SOURCE,
                "status": Project.Status.IN_PROGRESS,
                "status_label": "Open source module · Learning_Hub",
                "technologies": ["Python", "Django REST Framework", "PostgreSQL", "Redis", "Celery", "Django Channels", "Docker"],
                "implemented": [
                    "Separate domain apps for users, courses, ebooks, tests_engine, ai_tutor, and social",
                    "PostgreSQL persistence paired with Redis cache/broker configuration",
                    "Docker Compose and GitHub Actions definitions for repeatable setup",
                ],
                "in_progress": [
                    "Expanding integration test coverage across protected API routes",
                    "Refining async Celery task pipelines and WebSocket study state",
                ],
                "planned": ["Full OpenAPI contract checks in automated CI"],
                "architecture_notes": [
                    "Explicit separation between API serialization, domain models, and background task queues.",
                    "Designed with local fallback support alongside production Postgres + Redis containers.",
                ],
                "live_url": "",
                "github_url": "https://github.com/Pritamchaurasiya/Learning_Hub",
                "image": "/images/backend-architecture.svg",
                "image_alt": "Architecture diagram of LearningHub Django REST domain apps and Postgres/Redis layer",
                "is_featured": False,
                "sort_order": 2,
            },
            {
                "slug": "pritam-portfolio",
                "title": "Editorial Portfolio & Résumé",
                "tagline": "Next.js 16 App Router, Django 5 API & A4 CV",
                "description": (
                    "Story-driven developer portfolio combining a 2.5D scroll-choreographed intro, "
                    "cmdk palette, RSS feed, printable A4 résumé, and Django REST backend."
                ),
                "long_description": (
                    "Built from a centralized strict schema without fabricated metrics. Pairs warm editorial paper tokens "
                    "with deep ink dark mode, MDX articles, server-generated A4 PDFs, and responsive API integration."
                ),
                "category": Project.Category.OPEN_SOURCE,
                "status": Project.Status.VERIFIED,
                "status_label": "Verified · Running locally & static export",
                "technologies": ["Next.js 16", "React 19", "TypeScript", "Django 5", "DRF", "Tailwind CSS v4", "Vitest", "Pytest"],
                "implemented": [
                    "2.5D sticky scroll intro synced cleanly with Lenis + GSAP ScrollTrigger",
                    "cmdk Command Palette (⌘K / /), Portfolio Guide (N), and Shortcuts help (?)",
                    "Django 5 + DRF backend for A4 PDF résumé, inquiries, arcade leaderboards, and telemetry",
                ],
                "in_progress": ["Adding confirmed academic timeline & custom domain deployment"],
                "planned": ["Publishing unified production deployment with Redis caching"],
                "architecture_notes": [
                    "Server Components render core text into HTML; progressive API calls degrade gracefully offline.",
                    "WAL-tuned SQLite/PostgreSQL, ujson serialization, ETag 304 responses, and cached A4 PDFs.",
                ],
                "live_url": "",
                "github_url": "https://github.com/Pritamchaurasiya",
                "image": "/images/portfolio-system.svg",
                "image_alt": "Preview of Pritam editorial portfolio, 2.5D intro, and Command Palette architecture",
                "is_featured": False,
                "sort_order": 3,
            },
            {
                "slug": "browser-arcade-cli",
                "title": "Browser Arcade & CLI Inspector",
                "tagline": "Lazy-loaded canvas experiments & developer terminal",
                "description": (
                    "Zero-bloat client experiments isolated on /games/ and /colophon/ — "
                    "Pi Rush, Reaction Timer, Memory Match, Orbit Dodge, and CLI."
                ),
                "long_description": (
                    "Isolates interactive canvas rendering, synced leaderboard persistence, and a keyboard-first "
                    "portfolio CLI inspector with Tab autocomplete and command history."
                ),
                "category": Project.Category.EXPERIMENT,
                "status": Project.Status.VERIFIED,
                "status_label": "Experiment · Live on /games/ & /colophon/",
                "technologies": ["HTML5 Canvas", "TypeScript", "next/dynamic", "Django REST API", "Vitest"],
                "implemented": [
                    "Theme-aware HTML5 Canvas Orbit Dodge, Pi Rush, Reaction Timer, and Memory Match",
                    "Developer CLI on /colophon/ with Tab autocomplete and command history",
                    "Server-validated leaderboard API paired with localStorage offline resilience",
                ],
                "in_progress": ["Adding keyboard-only practice presets inside the arcade hub"],
                "planned": ["Optional shareable daily challenge snapshots"],
                "architecture_notes": [
                    "Loaded via next/dynamic({ ssr: false }) so game bundles stay excluded from main routes.",
                    "Canvas colors dynamically read CSS variables for Editorial and Charcoal themes.",
                ],
                "live_url": "/games/",
                "github_url": "https://github.com/Pritamchaurasiya",
                "image": "/images/arcade-cli-preview.svg",
                "image_alt": "Preview of Orbit Dodge Canvas arcade and interactive CLI inspector",
                "is_featured": False,
                "sort_order": 4,
            },
        ]

        for proj_data in projects_seed:
            Project.objects.update_or_create(slug=proj_data["slug"], defaults=proj_data)

        profile.principles.all().delete()
        Principle.objects.bulk_create(
            [
                Principle(profile=profile, title="Build for real people.", detail="Start from a genuine usability problem, not a checklist of buzzwords.", sort_order=1),
                Principle(profile=profile, title="Prefer understandable architecture.", detail="Clear modules and readable code beat clever abstractions every time.", sort_order=2),
                Principle(profile=profile, title="Keep interfaces purposeful.", detail="Every control, border, and transition should earn its place on the page.", sort_order=3),
                Principle(profile=profile, title="Make software maintainable.", detail="Typed data models, honest documentation, and predictable state make iteration safe.", sort_order=4),
                Principle(profile=profile, title="Improve through consistent iteration.", detail="Ship a solid foundation, test it in real browsers, and refine what breaks.", sort_order=5),
            ]
        )

        profile.capabilities.all().delete()
        Capability.objects.bulk_create(
            [
                Capability(
                    profile=profile,
                    number="01",
                    title="Backend & Data",
                    summary="Structured APIs, relational schemas, and asynchronous workflows explored through LearningHub and backend coursework.",
                    project_stack=["Python", "Django REST Framework", "PostgreSQL", "Redis", "Celery", "Django Channels"],
                    personal_focus=["REST API design", "Auth & session modeling", "Data validation"],
                    sort_order=1,
                ),
                Capability(
                    profile=profile,
                    number="02",
                    title="Frontend & Interface",
                    summary="Calm editorial layouts, interactive flows, and cross-platform UI experiments built with strong typography and keyboard support.",
                    project_stack=["React", "Next.js", "TypeScript", "Tailwind CSS", "Flutter / Dart"],
                    personal_focus=["Semantic HTML", "Accessible components", "Responsive CSS"],
                    sort_order=2,
                ),
                Capability(
                    profile=profile,
                    number="03",
                    title="Development & Deployment",
                    summary="Version-controlled workflows, containerized environment setup, and static/edge hosting with real verification.",
                    project_stack=["Docker", "GitHub Actions", "Cloudflare Pages"],
                    personal_focus=["Git & GitHub", "Browser DevTools", "Automated checks"],
                    sort_order=3,
                ),
            ]
        )

        profile.approach_steps.all().delete()
        ApproachStep.objects.bulk_create(
            [
                ApproachStep(profile=profile, number="01", title="Discover", summary="Clarify the actual problem before writing code.", details="Read existing workflows, map constraints, and separate what is confirmed from what still needs exploration.", touchpoints=["Understand the problem", "Study users", "Identify requirements"], sort_order=1),
                ApproachStep(profile=profile, number="02", title="Design", summary="Structure data, routes, and visual hierarchy early.", details="Define clean contracts, calm typography, and the simplest architecture that supports real growth.", touchpoints=["Define the experience", "Plan architecture", "Structure information"], sort_order=2),
                ApproachStep(profile=profile, number="03", title="Build", summary="Implement modular components and verify behavior.", details="Keep domain apps clean, isolate side effects, and test edge cases across mobile and desktop.", touchpoints=["Develop interfaces", "Implement logic", "Test functionality"], sort_order=3),
                ApproachStep(profile=profile, number="04", title="Improve", summary="Audit performance, accessibility, and real-world clarity.", details="Run type checks, lint, automated tests, and responsive inspections, fixing issues directly.", touchpoints=["Evaluate results", "Fix problems", "Optimize performance"], sort_order=4),
            ]
        )

        profile.now_items.all().delete()
        NowItem.objects.bulk_create(
            [
                NowItem(profile=profile, label="Current Focus", title="Web engineering & practical product building", detail="Deepening full-stack TypeScript, React, Next.js, and Django backend engineering.", sort_order=1),
                NowItem(profile=profile, label="Building", title="LearningHub (In Progress)", detail="Refining structured lesson flows, AI-assisted tutoring interactions, and backend reliability.", sort_order=2),
                NowItem(profile=profile, label="Engineering Discipline", title="Testing, accessibility & performance", detail="Practicing strict types, automated test suites, keyboard navigation, and sub-15ms API responses.", sort_order=3),
                NowItem(profile=profile, label="Exploring", title="Django REST Framework · PostgreSQL · Docker", detail="Studying backend request lifecycles, Redis caching, Celery workers, and reproducible containers.", sort_order=4),
                NowItem(profile=profile, label="Open To", title="Internships & thoughtful collaborations", detail="Student developer internships, engineering mentorship, and open-source learning.", sort_order=5),
            ]
        )

        profile.use_items.all().delete()
        UseItem.objects.bulk_create(
            [
                UseItem(profile=profile, name="Visual Studio Code", category="Editor", detail="Primary code editor for TypeScript, Python, MDX notes, and repository navigation.", sort_order=1),
                UseItem(profile=profile, name="Git & GitHub", category="Version Control", detail="Daily version control, branch discipline, and public project hosting.", sort_order=2),
                UseItem(profile=profile, name="Django 5, DRF & Next.js", category="Workflow", detail="Powering ultra-fast APIs, A4 PDF generation, and editorial frontend UI.", sort_order=3),
                UseItem(profile=profile, name="Pytest, Vitest, Ruff & ESLint", category="Testing", detail="Automated test suites, strict lint gates, and data integrity specs.", sort_order=4),
                UseItem(profile=profile, name="Docker & GitHub Actions", category="DevOps", detail="Reproducible backend containers and automated CI verification.", sort_order=5),
                UseItem(profile=profile, name="Chromium DevTools", category="Runtime", detail="Inspecting mobile layouts, console cleanliness, contrast, and network Server-Timing.", sort_order=6),
            ]
        )

        profile.learning_notes.all().delete()
        LearningNote.objects.bulk_create(
            [
                LearningNote(profile=profile, note_id="note-learninghub-calm-ux", tag="Product Note", title="What building LearningHub taught me about calm UX", body="An educational platform fails when lessons, practice exercises, and tutor guidance feel disconnected. Mapping the learner's path first makes navigation calmer.", related_blog_slug="building-learninghub", sort_order=1),
                LearningNote(profile=profile, note_id="note-backend-separation", tag="Backend Note", title="Why REST APIs, caches, and task workers split responsibilities", body="Django REST Framework handles validation and core business rules, PostgreSQL/SQLite WAL owns durable records, Redis/LocMem accelerates hot reads, and Celery keeps slow jobs off the request thread.", related_blog_slug="", sort_order=2),
                LearningNote(profile=profile, note_id="note-honest-docs", tag="Engineering Note", title="Writing honest documentation first", body="Separating implemented features from in-progress and planned items forces clarity across codebases and portfolios.", related_blog_slug="my-dev-tools", sort_order=3),
            ]
        )

        profile.faq_items.all().delete()
        FaqItem.objects.bulk_create(
            [
                FaqItem(profile=profile, question="How does sending a message from this site work?", answer="Submissions store safely in the Django inquiry API with idempotency protection and spam checks, with an instant mailto: composer fallback when running offline.", sort_order=1),
                FaqItem(profile=profile, question="What kind of opportunities or projects is Pritam looking for?", answer="Student developer internships, learning-oriented software engineering collaborations, web application prototypes, and constructive feedback.", sort_order=2),
                FaqItem(profile=profile, question="Which technologies are actively used vs. documented in LearningHub?", answer="This portfolio combines Next.js 16, React 19, TypeScript, Tailwind CSS, and a Django 5 + DRF backend. LearningHub documents Flutter/Dart, Django REST Framework, PostgreSQL, Redis, Celery, Django Channels, Docker, and GitHub Actions.", sort_order=3),
            ]
        )

        # Keep placeholder testimonials hidden (visible=False) per Truth & Attribution Rule
        profile.testimonials.all().delete()
        Testimonial.objects.bulk_create(
            [
                Testimonial(profile=profile, name="Example Collaborator", role="Software Developer", company="Tech Company", content="Placeholder testimonial. Replace with verified recommendations.", relationship="Collaborated on open source project", date_label="2024-11", visible=False, sort_order=1),
            ]
        )

        self.stdout.write(self.style.SUCCESS("Seeded Pritam Resume & Portfolio database cleanly."))
