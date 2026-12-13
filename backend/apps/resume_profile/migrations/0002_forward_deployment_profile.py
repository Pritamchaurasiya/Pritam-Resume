"""Refresh only the original public bio fields. Preserve CMS edits and all client records."""

from django.db import migrations
from django.utils import timezone

REVISIONS = {
    "site_url": (
        "https://pritam-portfolio.pages.dev",
        "https://pritam-resume.pages.dev",
    ),
    "positioning": (
        "Student Developer · Web & Software Projects",
        "Forward Deployment Engineer",
    ),
    "manifesto": (
        "Building useful products. Learning deeply. Shipping with purpose.",
        "I build the parts your customers see and the tools your team uses.",
    ),
    "hero_eyebrow": (
        "STUDENT DEVELOPER / PRODUCT BUILDER",
        "FORWARD DEPLOYMENT ENGINEER",
    ),
    "hero_headline": (
        "I turn ideas into useful digital products.",
        "I build websites and web apps with the people who use them.",
    ),
    "hero_supporting": (
        "I'm Pritam Chaurasiya. I explore software development, build web applications and work towards creating products that solve practical problems.",
        "I work with you to map out a customer journey, build a working preview and put it online.",
    ),
    "about_supporting": (
        "I'm Pritam Chaurasiya, a student developer exploring web technologies, software engineering and practical product development. I enjoy learning how products work, building real applications and improving them through iteration.",
        "I’m Pritam Chaurasiya, a Forward Deployment Engineer. I work directly with you to understand how you handle enquiries, bookings or orders. Then I build the website, connect it to your tools and test the whole journey with you before launch.",
    ),
    "professional_summary": (
        "Student developer exploring full-stack web engineering, cross-platform interfaces, and practical software products. Focused on clear architecture, honest documentation of real capabilities, and steady improvement through hands-on building.",
        "I turn day-to-day workflows into websites and web apps. I work directly with users, build accessible interfaces with React and Next.js, connect Django APIs to PostgreSQL and test the complete experience before deployment.",
    ),
}


def update_profile(apps, schema_editor, reverse=False):
    profiles = apps.get_model("resume_profile", "ProfileConfig").objects.using(
        schema_editor.connection.alias
    ).filter(slug="pritam-primary", full_name="Pritam Chaurasiya")
    for field, (before, after) in REVISIONS.items():
        if reverse:
            before, after = after, before
        profiles.filter(**{field: before}).update(**{field: after}, updated_at=timezone.now())


def restore_profile(apps, schema_editor):
    update_profile(apps, schema_editor, reverse=True)


class Migration(migrations.Migration):
    dependencies = [("resume_profile", "0001_initial")]
    operations = [migrations.RunPython(update_profile, restore_profile)]
