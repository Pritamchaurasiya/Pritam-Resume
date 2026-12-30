"""Grounded bilingual (English + Hinglish) portfolio assistant engine."""

from __future__ import annotations

import logging
import re
from typing import Any

import ujson
from django.conf import settings

from apps.blog.models import BlogPost
from apps.core.cache import get_or_set_versioned
from apps.resume_profile.services import get_portfolio_payload

logger = logging.getLogger(__name__)

_HINGLISH_MARKERS = re.compile(
    r"\b(kya|kaun|kaise|batao|baare|dikhao|hai|hain|tum|mera|unse|karo|karun|karein|chahiye|kahan|kidhar|banao)\b",
    re.IGNORECASE,
)
_ENGLISH_MARKERS = re.compile(
    r"\b(how|what|who|where|when|why|which|show|tell|can|do|does|is|are|the|me|resume|pdf)\b",
    re.IGNORECASE,
)
_DEVANAGARI_RE = re.compile(r"[\u0900-\u097F]")


def detect_language(query: str, preferred: str = "en") -> str:
    if _DEVANAGARI_RE.search(query) or _HINGLISH_MARKERS.search(query):
        return "hi"
    if _ENGLISH_MARKERS.search(query):
        return "en"
    return "hi" if preferred == "hi" else "en"


def _get_grounding_snapshot() -> dict[str, Any]:
    def _build() -> dict[str, Any]:
        portfolio = get_portfolio_payload()
        posts = list(
            BlogPost.objects.filter(published=True)
            .values("slug", "title", "description", "tags")[:10]
        )
        return {"portfolio": portfolio, "blog_posts": posts}

    return get_or_set_versioned("assistant", "grounding_snapshot", _build, timeout=300)


def answer_from_database(raw_query: str, preferred_lang: str = "en") -> dict[str, Any]:
    query = raw_query.strip()
    lang = detect_language(query, preferred_lang)
    q = query.lower()

    snapshot = _get_grounding_snapshot()
    portfolio = snapshot["portfolio"]
    identity = portfolio.get("identity", {})
    contact = portfolio.get("contact", {})
    hero = portfolio.get("hero", {})
    resume = portfolio.get("resume", {})
    featured = portfolio.get("featuredProject") or {}
    education = portfolio.get("education", {})
    posts = snapshot.get("blog_posts", [])

    if not query:
        return {
            "text": (
                "Kuch poochho — jaise Pritam ke baare me, LearningHub, tech stack, résumé PDF, ya contact details."
                if lang == "hi"
                else "Ask me about Pritam, LearningHub, his documented tech stack, PDF résumé, or how to get in touch."
            ),
            "detected_lang": lang,
            "links": [],
            "source": "db_rules",
        }

    if any(k in q for k in ("github", "repo", "source code")):
        return {
            "text": (
                f"Pritam ka GitHub profile {contact.get('githubHandle')} par hai, aur featured project LearningHub ka source repository GitHub par public hai."
                if lang == "hi"
                else f"Pritam's GitHub profile is at {contact.get('githubHandle')}, and the LearningHub repository is public on GitHub."
            ),
            "detected_lang": lang,
            "links": [
                {"label": "GitHub Profile", "href": contact.get("githubUrl", ""), "external": True},
                {"label": "LearningHub Repo", "href": featured.get("githubUrl") or contact.get("githubUrl", ""), "external": True},
            ],
            "source": "db_rules",
        }

    if any(k in q for k in ("contact", "whatsapp", "whats app", "वॉट्सऐप", "email", "linkedin", "reach", "connect", "sampark", "hire", "intern")):
        return {
            "text": (
                f"WhatsApp par jawab ke liye chhota form bharein. Aap Pritam ko direct email ({contact.get('email')}) bhej sakte hain, contact form submit kar sakte hain, ya LinkedIn aur GitHub par connect kar sakte hain."
                if lang == "hi"
                else f"Request a WhatsApp reply using the short form. You can reach Pritam directly at {contact.get('email')}, submit the interactive contact form, or connect via LinkedIn and GitHub."
            ),
            "detected_lang": lang,
            "links": [
                {
                    "label": "WhatsApp पर जवाब माँगें" if lang == "hi" else "Request a WhatsApp reply",
                    "href": "/request/?via=whatsapp" + ("&lang=hi" if lang == "hi" else ""),
                },
                {"label": f"Email {contact.get('email')}", "href": f"mailto:{contact.get('email')}", "external": True},
                {"label": "LinkedIn", "href": contact.get("linkedinUrl", ""), "external": True},
                {"label": "Contact Page", "href": "/contact/"},
            ],
            "source": "db_rules",
        }

    if any(k in q for k in ("resume", "résumé", "cv", "pdf")):
        return {
            "text": (
                "Pritam ka online printable A4 résumé aur dynamically generated A4 PDF download dono ready hain."
                if lang == "hi"
                else "Pritam's printable A4 résumé and dynamically generated A4 PDF / JSON-Resume exports are available directly."
            ),
            "detected_lang": lang,
            "links": [
                {"label": "Online Résumé", "href": "/resume/"},
                {"label": "Download A4 PDF", "href": "/api/v1/resume/pdf/?download=1", "external": True},
            ],
            "source": "db_rules",
        }

    if any(k in q for k in ("education", "college", "degree", "location", "city", "study")):
        location = identity.get("location", {})
        loc_confirmed = location.get("confirmed", False)
        studies = "; ".join(
            f"{entry['program']} ({entry['period']}, {entry['status']})"
            for entry in education.get("entries", [])
            if entry.get("confirmed")
        )
        edu_confirmed = education.get("confirmed", False) and bool(studies)
        if lang == "hi":
            loc_msg = f"Pritam {location['value']} se hain" if loc_confirmed else "Location abhi editable/pending confirmation hai"
            edu_msg = f"Education: {studies}" if edu_confirmed else "Education section abhi editable placeholder hai (unconfirmed details fabricate nahi ki gayi hain)"
        else:
            loc_msg = f"Pritam is based in {location['value']}" if loc_confirmed else "Location is editable (pending confirmation)"
            edu_msg = f"Education: {studies}" if edu_confirmed else "Education remains an editable placeholder until confirmed"
        text = f"{loc_msg}. {edu_msg}."
        return {
            "text": text,
            "detected_lang": lang,
            "links": [{"label": "About & Education", "href": "/about/"}],
            "source": "db_rules",
        }

    if any(k in q for k in ("tech", "stack", "framework", "language", "django", "flutter", "backend", "api", "skill")):
        lh_tech = ", ".join(featured.get("technologies", []))
        skills = resume.get("skills", {})
        langs = ", ".join(skills.get("languages", []))
        return {
            "text": (
                f"Documented stack me {langs} shamil hain. LearningHub me {lh_tech} use hua hai, aur yeh portfolio Next.js 16 + Python Django 5 REST backend par chalta hai."
                if lang == "hi"
                else f"Documented languages include {langs}. LearningHub uses {lh_tech}, while this portfolio pairs Next.js 16 with a Python Django 5 + DRF backend."
            ),
            "detected_lang": lang,
            "links": [
                {"label": "Inspect Work Details", "href": "/work/"},
                {"label": "See Colophon", "href": "/colophon/"},
            ],
            "source": "db_rules",
        }

    if any(k in q for k in ("learninghub", "learning hub", "project", "demo", "work")):
        impl = "; ".join(featured.get("highlights", {}).get("implemented", [])[:2])
        return {
            "text": (
                f"LearningHub ek e-learning platform project hai ({featured.get('statusLabel')}). Implemented: {impl}."
                if lang == "hi"
                else f"{featured.get('description')} Status: {featured.get('statusLabel')}. Implemented highlights: {impl}."
            ),
            "detected_lang": lang,
            "links": [
                {"label": "Live Demo", "href": featured.get("liveUrl") or "/work/", "external": bool(featured.get("liveUrl"))},
                {"label": "Work Deep Dive", "href": "/work/"},
            ],
            "source": "db_rules",
        }

    if any(k in q for k in ("game", "arcade", "pi rush", "leaderboard", "score")):
        return {
            "text": (
                "Arcade section (/games/) me 4 games hain: Pi Rush (60s 3-round sprint), Reaction Timer, Memory Match, aur Orbit Dodge — global Django leaderboard sync ke saath."
                if lang == "hi"
                else "The Games Arcade (/games/) includes Pi Rush, Reaction Timer, Memory Match, and Orbit Dodge with backend leaderboard sync."
            ),
            "detected_lang": lang,
            "links": [{"label": "Open Games Arcade", "href": "/games/"}],
            "source": "db_rules",
        }

    if any(k in q for k in ("blog", "article", "note", "write", "writing")):
        titles = ", ".join(p["title"] for p in posts[:2]) or "engineering articles"
        return {
            "text": (
                f"Blog par {len(posts)} published articles hain, jaise: {titles}."
                if lang == "hi"
                else f"There are {len(posts)} published blog articles, including: {titles}."
            ),
            "detected_lang": lang,
            "links": [{"label": "Read Blog", "href": "/blog/"}],
            "source": "db_rules",
        }

    # Default intro / about Pritam
    return {
        "text": (
            hero.get("aboutSupporting") or identity.get("fullName", "Pritam Chaurasiya")
            if lang == "en"
            else f"{identity.get('fullName', 'Pritam Chaurasiya')} ek {identity.get('positioning', 'web developer')} hain. Woh aapke saath website banate hain aur launch se pehle test karte hain."
        ),
        "detected_lang": lang,
        "links": [
            {"label": "About Pritam", "href": "/about/"},
            {"label": "View Projects", "href": "/work/"},
            {"label": "Résumé", "href": "/resume/"},
        ],
        "source": "db_rules",
    }


def answer_with_optional_gemini(raw_query: str, preferred_lang: str = "en") -> dict[str, Any]:
    """Use Gemini grounded synthesis when explicitly enabled, falling back cleanly to DB rules."""
    base_reply = answer_from_database(raw_query, preferred_lang)
    if not (settings.ENABLE_GEMINI_ASSISTANT and settings.GEMINI_API_KEY and raw_query.strip()):
        return base_reply

    try:
        from google import genai  # type: ignore

        snapshot = _get_grounding_snapshot()
        client = genai.Client(api_key=settings.GEMINI_API_KEY)
        lang_hint = "Hinglish/Hindi" if base_reply["detected_lang"] == "hi" else "English"
        prompt = (
            "You are Portfolio Guide for Pritam Chaurasiya. "
            f"Respond concisely (2-3 sentences) in {lang_hint} using ONLY the verified JSON facts below. "
            "Never invent jobs, degrees, locations, or metrics. If something is marked confirmed=false, state it is editable/unconfirmed.\n\n"
            f"VERIFIED_DATA:\n{ujson.dumps(snapshot, ensure_ascii=False)[:6000]}\n\n"
            f"USER_QUESTION: {raw_query.strip()}"
        )
        result = client.models.generate_content(model=settings.GEMINI_MODEL, contents=prompt)
        text = (getattr(result, "text", "") or "").strip()
        if text:
            return {**base_reply, "text": text, "source": "gemini_grounded"}
    except Exception as exc:
        logger.warning("Gemini assistant fallback triggered: %s", exc)

    return base_reply
