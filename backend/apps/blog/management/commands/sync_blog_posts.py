"""Management command to sync Portfolio/content/blog/*.mdx into BlogPost records."""

from __future__ import annotations

import datetime
import math
from pathlib import Path

import yaml
from django.conf import settings
from django.core.management.base import BaseCommand

from apps.blog.models import BlogPost


def _parse_mdx_file(file_path: Path) -> tuple[dict, str]:
    text = file_path.read_text(encoding="utf-8")
    if text.startswith("---"):
        parts = text.split("---", 2)
        if len(parts) == 3:
            meta = yaml.safe_load(parts[1]) or {}
            body = parts[2].strip()
            return meta, body
    return {}, text


class Command(BaseCommand):
    help = "Sync Markdown/MDX blog articles from PORTFOLIO_BLOG_DIR into BlogPost table."

    def handle(self, *args, **options) -> None:
        blog_dir = Path(settings.PORTFOLIO_BLOG_DIR)
        if not blog_dir.is_dir():
            self.stdout.write(self.style.WARNING(f"Blog directory not found: {blog_dir}"))
            return

        synced = 0
        for mdx_file in sorted(blog_dir.glob("*.mdx")):
            slug = mdx_file.stem
            meta, body = _parse_mdx_file(mdx_file)
            words = max(1, len(body.split()))
            reading_mins = max(1, math.ceil(words / 200))
            raw_date = meta.get("date", datetime.date.today().isoformat())
            pub_date = (
                raw_date
                if isinstance(raw_date, datetime.date)
                else datetime.date.fromisoformat(str(raw_date))
            )

            BlogPost.objects.update_or_create(
                slug=slug,
                defaults={
                    "title": str(meta.get("title", slug.replace("-", " ").title())),
                    "description": str(meta.get("description", "")),
                    "body_mdx": body,
                    "tags": list(meta.get("tags", [])),
                    "author": "Pritam Chaurasiya",
                    "cover_image": str(meta.get("coverImage", "")),
                    "reading_time": f"{reading_mins} min read",
                    "published": bool(meta.get("published", True)),
                    "published_at": pub_date,
                },
            )
            synced += 1

        self.stdout.write(self.style.SUCCESS(f"Synced {synced} blog article(s)."))
