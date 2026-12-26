"""Query-optimized, cached service layer for resume and portfolio payloads."""

from __future__ import annotations

import hashlib
from typing import Any

import ujson
from django.db.models import Prefetch

from apps.core.cache import get_or_set_versioned

from .models import ProfileConfig, Project, Testimonial


def _get_active_profile(*, portfolio: bool = False) -> ProfileConfig | None:
    profiles = ProfileConfig.objects.filter(is_active=True).prefetch_related(
        "education_entries", "experience_items", "skill_groups"
    )
    if portfolio:
        profiles = profiles.prefetch_related(
            "principles",
            "capabilities",
            "approach_steps",
            "now_items",
            "use_items",
            "learning_notes",
            "faq_items",
            Prefetch(
                "testimonials",
                queryset=Testimonial.objects.filter(visible=True),
                to_attr="public_testimonials",
            ),
        )
    return profiles.first()


def _serialize_project(project: Project) -> dict[str, Any]:
    return {
        "id": project.slug,
        "slug": project.slug,
        "title": project.title,
        "tagline": project.tagline,
        "description": project.description,
        "longDescription": project.long_description,
        "category": project.category,
        "status": project.status,
        "statusLabel": project.status_label,
        "technologies": project.technologies,
        "liveUrl": project.live_url or None,
        "githubUrl": project.github_url or None,
        "image": project.image or None,
        "imageAlt": project.image_alt or None,
        "isFeatured": project.is_featured,
        "highlights": {
            "implemented": project.implemented,
            "inProgress": project.in_progress,
            "planned": project.planned,
        },
        "architectureNotes": project.architecture_notes,
    }


def _serialize_resume(profile: ProfileConfig | None) -> dict[str, Any]:
    if profile is None:
        return {"seeded": False, "identity": {}, "skills": {}, "education": {"confirmed": False, "entries": []}, "experience": {"items": []}, "projects": []}

    skills_map: dict[str, list[str]] = {
        "languages": [],
        "frontend": [],
        "backendAndData": [],
        "toolingAndDevops": [],
        "currentlyDeepening": [],
    }
    for group in profile.skill_groups.all():
        skills_map[group.key] = list(group.items)

    projects = list(Project.objects.all())
    featured = next((p for p in projects if p.is_featured), projects[0] if projects else None)

    return {
        "seeded": True,
        "version": profile.resume_version,
        "updatedAt": profile.updated_at.isoformat(),
        "identity": {
            "fullName": profile.full_name,
            "wordmark": profile.wordmark,
            "positioning": profile.positioning,
            "manifesto": profile.manifesto,
            "currentFocus": profile.current_focus,
            "availability": {
                "value": profile.availability_value,
                "confirmed": profile.availability_confirmed,
                "placeholderNote": profile.availability_note,
            },
            "location": {
                "value": profile.location_value,
                "confirmed": profile.location_confirmed,
                "placeholderNote": profile.location_note,
            },
        },
        "contact": {
            "email": profile.email,
            "githubUrl": profile.github_url,
            "githubHandle": profile.github_handle,
            "linkedinUrl": profile.linkedin_url,
            "linkedinLabel": profile.linkedin_label,
        },
        "resume": {
            "professionalSummary": profile.professional_summary,
            "pdfNote": profile.pdf_note,
            "certificationsNote": profile.certifications_note,
            "achievementsNote": profile.achievements_note,
            "skills": skills_map,
        },
        "education": {
            "confirmed": profile.education_confirmed,
            "placeholderNotice": profile.education_notice,
            "entries": [
                {
                    "institution": entry.institution,
                    "program": entry.program,
                    "period": entry.period,
                    "status": entry.status,
                    "notes": entry.notes,
                    "confirmed": entry.confirmed,
                }
                for entry in profile.education_entries.all()
            ],
        },
        "experience": {
            "summaryNote": profile.experience_summary_note,
            "items": [
                {
                    "role": item.role,
                    "context": item.context,
                    "period": item.period,
                    "type": item.entry_type,
                    "points": item.points,
                }
                for item in profile.experience_items.all()
            ],
        },
        "featuredProject": _serialize_project(featured) if featured else None,
        "projects": [_serialize_project(p) for p in projects],
    }


def _build_resume_payload_uncached() -> dict[str, Any]:
    return _serialize_resume(_get_active_profile())


def get_resume_payload() -> dict[str, Any]:
    return get_or_set_versioned("resume_profile", "resume_payload", _build_resume_payload_uncached, timeout=600)


def _build_portfolio_payload_uncached() -> dict[str, Any]:
    # Both sections must come from the very same active profile.
    profile = _get_active_profile(portfolio=True)
    base = _serialize_resume(profile)
    if profile is None:
        return base

    visible_testimonials = [
        {
            "id": str(t.id),
            "name": t.name,
            "role": t.role,
            "company": t.company,
            "content": t.content,
            "relationship": t.relationship,
            "date": t.date_label,
            "linkedinUrl": t.linkedin_url or None,
        }
        for t in profile.public_testimonials
    ]

    return {
        **base,
        "hero": {
            "eyebrow": profile.hero_eyebrow,
            "headline": profile.hero_headline,
            "supporting": profile.hero_supporting,
            "aboutSupporting": profile.about_supporting,
            "portraitSrc": profile.portrait_src,
            "portraitAlt": profile.portrait_alt,
            "interests": profile.interests,
        },
        "principles": [{"title": p.title, "detail": p.detail} for p in profile.principles.all()],
        "capabilities": [
            {
                "number": c.number,
                "title": c.title,
                "summary": c.summary,
                "projectStack": c.project_stack,
                "personalFocus": c.personal_focus,
            }
            for c in profile.capabilities.all()
        ],
        "approach": [
            {
                "number": a.number,
                "title": a.title,
                "summary": a.summary,
                "details": a.details,
                "touchpoints": a.touchpoints,
            }
            for a in profile.approach_steps.all()
        ],
        "now": [{"label": n.label, "title": n.title, "detail": n.detail} for n in profile.now_items.all()],
        "uses": [{"name": u.name, "category": u.category, "detail": u.detail} for u in profile.use_items.all()],
        "notes": [
            {
                "id": n.note_id,
                "tag": n.tag,
                "title": n.title,
                "body": n.body,
                "relatedBlogSlug": n.related_blog_slug or None,
            }
            for n in profile.learning_notes.all()
        ],
        "contactFaq": [{"question": f.question, "answer": f.answer} for f in profile.faq_items.all()],
        "testimonials": visible_testimonials,
        "colophon": {
            "summary": profile.colophon_summary,
            "architectureRules": profile.colophon_rules,
        },
    }


def get_portfolio_payload() -> dict[str, Any]:
    return get_or_set_versioned("resume_profile", "portfolio_payload", _build_portfolio_payload_uncached, timeout=600)


def compute_digest(data: Any) -> str:
    serialized = ujson.dumps(data, ensure_ascii=False, sort_keys=True)
    return hashlib.sha256(serialized.encode("utf-8")).hexdigest()[:20]
