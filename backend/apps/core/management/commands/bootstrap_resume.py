"""Idempotent bootstrap command for migrations, seeding, static assets, and cache warming."""

from __future__ import annotations

import time
from typing import Any

from django.core.management import call_command
from django.core.management.base import BaseCommand, CommandParser

from apps.blog.models import BlogPost
from apps.resume_profile.pdf import render_resume_a4_pdf
from apps.resume_profile.services import get_portfolio_payload, get_resume_payload


class Command(BaseCommand):
    help = "Run migrations, seed portfolio & blog data, collect static assets, and warm response caches."

    def add_arguments(self, parser: CommandParser) -> None:
        parser.add_argument(
            "--skip-static",
            action="store_true",
            help="Skip running collectstatic --noinput.",
        )

    def handle(self, *args: Any, **options: Any) -> None:
        started = time.perf_counter()
        skip_static = bool(options.get("skip_static", False))
        verbosity = int(options.get("verbosity", 1))

        self.stdout.write("1/5 Running database migrations...")
        call_command(
            "migrate",
            interactive=False,
            verbosity=0 if verbosity == 0 else 1,
            stdout=self.stdout,
            stderr=self.stderr,
        )

        self.stdout.write("2/5 Seeding portfolio & résumé records...")
        call_command(
            "seed_portfolio",
            verbosity=verbosity,
            stdout=self.stdout,
            stderr=self.stderr,
        )

        self.stdout.write("3/5 Syncing MDX blog posts...")
        call_command(
            "sync_blog_posts",
            verbosity=verbosity,
            stdout=self.stdout,
            stderr=self.stderr,
        )

        if skip_static:
            static_status = "skipped"
            self.stdout.write("4/5 Skipping collectstatic (--skip-static).")
        else:
            static_status = "collected"
            self.stdout.write("4/5 Collecting static files...")
            call_command(
                "collectstatic",
                interactive=False,
                verbosity=0 if verbosity == 0 else 1,
                stdout=self.stdout,
                stderr=self.stderr,
            )

        self.stdout.write("5/5 Warming résumé, portfolio, and A4 PDF caches...")
        resume_payload = get_resume_payload()
        portfolio_payload = get_portfolio_payload()
        pdf_bytes, pdf_digest = render_resume_a4_pdf(resume_payload)

        elapsed_ms = round((time.perf_counter() - started) * 1000.0, 1)
        published_posts = BlogPost.objects.filter(published=True).count()
        projects_count = len(portfolio_payload.get("projects", []))

        self.stdout.write(
            self.style.SUCCESS(
                "Bootstrap complete: "
                f"projects={projects_count}, "
                f"published_posts={published_posts}, "
                f"static={static_status}, "
                f"pdf_bytes={len(pdf_bytes)}, "
                f"pdf_etag={pdf_digest}, "
                f"elapsed_ms={elapsed_ms}"
            )
        )
