"""Ultra-fast cached A4 vector PDF, Plain Text CV, and JSON-Resume exporters."""

from __future__ import annotations

import hashlib
import io
from html import escape
from typing import Any

import ujson
from django.core.cache import cache
from reportlab.graphics import renderSVG
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    HRFlowable,
    KeepTogether,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

INK = colors.HexColor("#141311")
STONE = colors.HexColor("#68635C")
ACCENT = colors.HexColor("#D94E34")
PAPER_BOX = colors.HexColor("#FAF9F6")
HAIRLINE = colors.HexColor("#E6E0D8")


def _safe(text: Any) -> str:
    return escape(str(text or ""))


def _institution_line(entry: dict[str, Any]) -> str:
    return " — ".join(filter(None, [entry.get("institution"), entry.get("status")]))


def _experience_items(resume_payload: dict[str, Any]) -> list[dict[str, Any]]:
    """Experience entries, minus the one that repeats the featured project section."""
    title = (resume_payload.get("featuredProject") or {}).get("title")
    return [
        item
        for item in resume_payload.get("experience", {}).get("items", [])
        if not title or title not in item.get("role", "")
    ]


def _build_pdf_bytes_uncached(resume_payload: dict[str, Any]) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=14 * mm,
        rightMargin=14 * mm,
        topMargin=13 * mm,
        bottomMargin=13 * mm,
        title=f"{resume_payload.get('identity', {}).get('fullName', 'Pritam Chaurasiya')} — Resume",
        author=resume_payload.get("identity", {}).get("fullName", "Pritam Chaurasiya"),
        subject="Developer Resume",
    )

    base = getSampleStyleSheet()
    name_style = ParagraphStyle(
        "ResumeName",
        parent=base["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=20,
        leading=23,
        textColor=INK,
        spaceAfter=2,
    )
    role_style = ParagraphStyle(
        "ResumeRole",
        parent=base["Normal"],
        fontName="Courier-Bold",
        fontSize=8.5,
        leading=11,
        textColor=ACCENT,
        spaceAfter=4,
    )
    meta_style = ParagraphStyle(
        "ResumeMeta",
        parent=base["Normal"],
        fontName="Courier",
        fontSize=8,
        leading=11,
        textColor=STONE,
        alignment=2,
    )
    eyebrow_style = ParagraphStyle(
        "SectionEyebrow",
        parent=base["Heading2"],
        fontName="Courier-Bold",
        fontSize=8.5,
        leading=11,
        textColor=ACCENT,
        spaceBefore=6,
        spaceAfter=4,
    )
    body_style = ParagraphStyle(
        "ResumeBody",
        parent=base["Normal"],
        fontName="Helvetica",
        fontSize=9.2,
        leading=13,
        textColor=INK,
    )
    muted_style = ParagraphStyle(
        "ResumeMuted",
        parent=base["Normal"],
        fontName="Helvetica",
        fontSize=8.5,
        leading=12,
        textColor=STONE,
    )
    item_title_style = ParagraphStyle(
        "ItemTitle",
        parent=base["Normal"],
        fontName="Helvetica-Bold",
        fontSize=9.6,
        leading=13,
        textColor=INK,
    )

    identity = resume_payload.get("identity", {})
    contact = resume_payload.get("contact", {})
    resume = resume_payload.get("resume", {})
    education = resume_payload.get("education", {})
    experience = resume_payload.get("experience", {})
    featured = resume_payload.get("featuredProject")
    skills = resume.get("skills", {})

    loc = identity.get("location", {})
    loc_text = loc.get("value") if loc.get("confirmed") else "Editable (pending confirmation)"

    left_header = [
        Paragraph(_safe(identity.get("fullName", "Pritam Chaurasiya")), name_style),
        Paragraph(_safe(identity.get("positioning", "")).upper(), role_style),
    ]
    email = _safe(contact.get("email", ""))
    github_url = _safe(contact.get("githubUrl", ""))
    github_handle = _safe(contact.get("githubHandle", ""))
    linkedin_url = _safe(contact.get("linkedinUrl", ""))
    linkedin_label = _safe(contact.get("linkedinLabel", ""))

    right_lines = (
        f'<link href="mailto:{email}">{email}</link><br/>'
        f'<link href="{github_url}">{github_handle}</link><br/>'
        f'<link href="{linkedin_url}">{linkedin_label}</link><br/>'
        f"Location: {_safe(loc_text)}"
    )
    header_table = Table(
        [[left_header, Paragraph(right_lines, meta_style)]],
        colWidths=[102 * mm, 80 * mm],
    )
    header_table.setStyle(
        TableStyle(
            [
                ("VALIGN", (0, 0), (-1, -1), "BOTTOM"),
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                ("TOPPADDING", (0, 0), (-1, -1), 0),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ]
        )
    )

    story: list[Any] = [
        header_table,
        HRFlowable(width="100%", thickness=0.75, color=HAIRLINE, spaceBefore=2, spaceAfter=6),
    ]

    # 01 Summary
    story.append(Paragraph("01 · PROFESSIONAL SUMMARY", eyebrow_style))
    story.append(Paragraph(_safe(resume.get("professionalSummary", "")), body_style))
    story.append(Spacer(1, 5))

    # 02 Technical Skills
    story.append(Paragraph("02 · TECHNICAL SKILLS", eyebrow_style))
    skill_rows = [
        [
            Paragraph("<b>Languages</b><br/>" + _safe(" · ".join(skills.get("languages", []))), muted_style),
            Paragraph("<b>Frontend</b><br/>" + _safe(" · ".join(skills.get("frontend", []))), muted_style),
        ],
        [
            Paragraph("<b>Backend &amp; Data</b><br/>" + _safe(" · ".join(skills.get("backendAndData", []))), muted_style),
            Paragraph(
                "<b>Tooling &amp; Focus</b><br/>"
                + _safe(" · ".join([*skills.get("toolingAndDevops", []), *skills.get("currentlyDeepening", [])])),
                muted_style,
            ),
        ],
    ]
    skill_table = Table(skill_rows, colWidths=[90 * mm, 90 * mm])
    skill_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), PAPER_BOX),
                ("BOX", (0, 0), (-1, -1), 0.5, HAIRLINE),
                ("INNERGRID", (0, 0), (-1, -1), 0.5, HAIRLINE),
                ("TOPPADDING", (0, 0), (-1, -1), 6),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ]
        )
    )
    story.append(skill_table)
    story.append(Spacer(1, 5))

    # 03 Experience
    story.append(Paragraph("03 · EXPERIENCE &amp; PROJECTS", eyebrow_style))
    if experience.get("summaryNote"):
        story.append(Paragraph(_safe(experience["summaryNote"]), muted_style))
        story.append(Spacer(1, 3))
    for item in _experience_items(resume_payload):
        exp_block: list[Any] = [
            Paragraph(
                f"{_safe(item.get('role'))} <font name='Courier' size='8' color='#68635C'>({ _safe(item.get('period')) })</font>",
                item_title_style,
            ),
            Paragraph(f"<font name='Courier' size='8' color='#D94E34'>{_safe(item.get('context'))}</font>", muted_style),
        ]
        for pt in item.get("points", []):
            exp_block.append(Paragraph(f"• {_safe(pt)}", muted_style))
        exp_block.append(Spacer(1, 4))
        story.append(KeepTogether(exp_block))
    story.append(Spacer(1, 2))

    # 04 Featured Project
    if featured:
        proj_block: list[Any] = [
            Paragraph("04 · FEATURED PROJECT", eyebrow_style),
            Paragraph(
                f"{_safe(featured.get('title'))} <font name='Courier' size='8' color='#D94E34'>[{_safe(featured.get('statusLabel'))}]</font>",
                item_title_style,
            ),
            Paragraph(_safe(featured.get("longDescription", "")), muted_style),
            Paragraph(
                f"<b>Stack:</b> {_safe(', '.join(featured.get('technologies', [])))}",
                muted_style,
            ),
        ]
        for bullet in featured.get("highlights", {}).get("implemented", []):
            proj_block.append(Paragraph(f"• Implemented: {_safe(bullet)}", muted_style))
        if featured.get("liveUrl") or featured.get("githubUrl"):
            proj_block.append(
                Paragraph(
                    f"<font name='Courier' size='7.8'>Demo: {_safe(featured.get('liveUrl') or 'N/A')} · Source: {_safe(featured.get('githubUrl') or 'N/A')}</font>",
                    muted_style,
                )
            )
        story.append(KeepTogether(proj_block))
        story.append(Spacer(1, 5))

    # 05 Education
    story.append(Paragraph("05 · EDUCATION", eyebrow_style))
    for entry in education.get("entries", []):
        edu_block = [
            Paragraph(
                f"{_safe(entry.get('program'))} <font name='Courier' size='8' color='#68635C'>({ _safe(entry.get('period')) })</font>",
                item_title_style,
            ),
            Paragraph(_safe(_institution_line(entry)), muted_style),
        ]
        if entry.get("notes"):
            edu_block.append(Paragraph(_safe(entry["notes"]), muted_style))
        story.append(KeepTogether(edu_block))

    if resume.get("certificationsNote"):
        story.append(
            Paragraph(f"Certification: {_safe(resume['certificationsNote'])}", muted_style)
        )

    if resume.get("achievementsNote"):
        story.append(Spacer(1, 6))
        story.append(HRFlowable(width="100%", thickness=0.5, color=HAIRLINE, spaceAfter=4))
        story.append(Paragraph(_safe(resume["achievementsNote"]), muted_style))

    doc.build(story)
    return buffer.getvalue()


def render_resume_a4_pdf(resume_payload: dict[str, Any]) -> tuple[bytes, str]:
    """Return cached A4 PDF bytes and deterministic ETag digest."""
    digest = hashlib.sha256(
        ujson.dumps(resume_payload, ensure_ascii=False, sort_keys=True).encode("utf-8")
    ).hexdigest()[:20]
    cache_key = f"resume_pdf:{digest}"
    cached = cache.get(cache_key)
    if isinstance(cached, (bytes, bytearray)):
        return bytes(cached), digest
    pdf_bytes = _build_pdf_bytes_uncached(resume_payload)
    cache.set(cache_key, pdf_bytes, timeout=86400)
    return pdf_bytes, digest


def render_resume_plain_text(resume_payload: dict[str, Any]) -> str:
    identity = resume_payload.get("identity", {})
    contact = resume_payload.get("contact", {})
    resume = resume_payload.get("resume", {})
    skills = resume.get("skills", {})
    featured = resume_payload.get("featuredProject") or {}
    loc = identity.get("location", {})
    loc_text = loc.get("value") if loc.get("confirmed") else "Editable (pending confirmation)"

    lines = [
        f"{identity.get('fullName', '')} — {identity.get('positioning', '')}",
        f"Email: {contact.get('email', '')}",
        f"GitHub: {contact.get('githubUrl', '')}",
        f"LinkedIn: {contact.get('linkedinUrl', '')}",
        f"Location: {loc_text}",
        "",
        "SUMMARY",
        resume.get("professionalSummary", ""),
        "",
        "TECHNICAL SKILLS",
        f"Languages: {', '.join(skills.get('languages', []))}",
        f"Frontend: {', '.join(skills.get('frontend', []))}",
        f"Backend & Data: {', '.join(skills.get('backendAndData', []))}",
        f"Tooling: {', '.join(skills.get('toolingAndDevops', []))}",
        "",
        "FEATURED PROJECT",
        f"{featured.get('title', '')} ({featured.get('statusLabel', '')})",
        featured.get("longDescription", ""),
        f"Demo: {featured.get('liveUrl') or 'N/A'} | Source: {featured.get('githubUrl') or 'N/A'}",
        "",
        "EXPERIENCE & PROJECTS",
    ]
    for item in _experience_items(resume_payload):
        lines.append(f"{item.get('role')} — {item.get('context')} ({item.get('period')})")
        for pt in item.get("points", []):
            lines.append(f"- {pt}")
    lines += ["", "EDUCATION"]
    for entry in resume_payload.get("education", {}).get("entries", []):
        lines.append(f"{entry.get('program')} ({entry.get('period')}) — {_institution_line(entry)}")
    if resume.get("certificationsNote"):
        lines.append(f"Certification: {resume['certificationsNote']}")
    return "\n".join(lines)


def render_json_resume(resume_payload: dict[str, Any]) -> dict[str, Any]:
    """Export portfolio résumé following the open JSON Resume v1 schema."""
    identity = resume_payload.get("identity", {})
    contact = resume_payload.get("contact", {})
    resume = resume_payload.get("resume", {})
    skills = resume.get("skills", {})
    loc = identity.get("location", {})

    skill_labels = [
        ("Languages", skills.get("languages", [])),
        ("Frontend", skills.get("frontend", [])),
        ("Backend & Data", skills.get("backendAndData", [])),
        ("Tooling & DevOps", skills.get("toolingAndDevops", [])),
        ("Currently Deepening", skills.get("currentlyDeepening", [])),
    ]

    return {
        "$schema": "https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json",
        "basics": {
            "name": identity.get("fullName", ""),
            "label": identity.get("positioning", ""),
            "email": contact.get("email", ""),
            "summary": resume.get("professionalSummary", ""),
            "location": {
                "city": loc.get("value") if loc.get("confirmed") else "Editable (unconfirmed)",
            },
            "profiles": [
                {"network": "GitHub", "username": "Pritamchaurasiya", "url": contact.get("githubUrl", "")},
                {"network": "LinkedIn", "url": contact.get("linkedinUrl", "")},
            ],
        },
        "work": [
            {
                "name": item.get("context", ""),
                "position": item.get("role", ""),
                "startDate": item.get("period", ""),
                "highlights": item.get("points", []),
            }
            for item in _experience_items(resume_payload)
        ],
        "education": [
            {
                "institution": entry.get("institution", ""),
                "studyType": entry.get("program", ""),
                "startDate": entry.get("period", ""),
                "score": entry.get("status", ""),
                "courses": [entry.get("notes", "")] if entry.get("notes") else [],
            }
            for entry in resume_payload.get("education", {}).get("entries", [])
        ],
        "skills": [{"name": name, "keywords": items} for name, items in skill_labels if items],
        "certificates": [{"name": note} for note in [resume.get("certificationsNote")] if note],
        "projects": [
            {
                "name": proj.get("title", ""),
                "description": proj.get("description", ""),
                "highlights": proj.get("highlights", {}).get("implemented", []),
                "keywords": proj.get("technologies", []),
                "url": proj.get("liveUrl") or proj.get("githubUrl") or "",
            }
            for proj in resume_payload.get("projects", [])
        ],
        "meta": {
            "version": resume_payload.get("version", "2026.1"),
            "canonical": "/api/v1/resume/json-resume/",
            "truthStandard": "All unconfirmed education/location fields explicitly labeled.",
        },
    }


def render_resume_qr_svg(target_url: str) -> bytes:
    """Render and cache a crisp vector SVG QR code for the given target URL."""
    digest = hashlib.sha256(target_url.encode("utf-8")).hexdigest()
    cache_key = f"resume_qr_svg:{digest}"
    cached = cache.get(cache_key)
    if isinstance(cached, (bytes, bytearray)):
        return bytes(cached)

    size = 180.0
    qr_widget = QrCodeWidget(target_url)
    x0, y0, x1, y1 = qr_widget.getBounds()
    width = max(float(x1 - x0), 1.0)
    height = max(float(y1 - y0), 1.0)
    scale_x = size / width
    scale_y = size / height
    drawing = Drawing(
        size,
        size,
        transform=[scale_x, 0, 0, scale_y, -float(x0) * scale_x, -float(y0) * scale_y],
    )
    drawing.add(qr_widget)
    svg_text = renderSVG.drawToString(drawing)
    svg_bytes = svg_text.encode("utf-8") if isinstance(svg_text, str) else bytes(svg_text)
    cache.set(cache_key, svg_bytes, timeout=86400)
    return svg_bytes
