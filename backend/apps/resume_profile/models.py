"""Relational models for Pritam's portfolio and dynamic online/PDF résumé."""

from __future__ import annotations

from django.db import models


class ProfileConfig(models.Model):
    """Primary portfolio identity, contact, and résumé metadata."""

    slug = models.SlugField(max_length=64, unique=True, default="pritam-primary")
    is_active = models.BooleanField(default=True, db_index=True)
    site_url = models.URLField(default="https://pritam-portfolio.pages.dev")
    resume_version = models.CharField(max_length=32, default="2026.1")

    # Identity
    full_name = models.CharField(max_length=120)
    wordmark = models.CharField(max_length=40, default="pritam.")
    positioning = models.CharField(max_length=180)
    manifesto = models.CharField(max_length=255)
    hero_eyebrow = models.CharField(max_length=120)
    hero_headline = models.CharField(max_length=255)
    hero_supporting = models.TextField()
    about_supporting = models.TextField()
    portrait_src = models.CharField(max_length=255, default="/images/pritam-portrait.jpg")
    portrait_alt = models.CharField(max_length=255, default="Portrait of Pritam Chaurasiya")
    current_focus = models.CharField(max_length=255)
    interests = models.JSONField(default=list)

    # Editable/Unconfirmed Truth-Rule Fields
    availability_value = models.CharField(max_length=255)
    availability_confirmed = models.BooleanField(default=False)
    availability_note = models.TextField(blank=True)

    location_value = models.CharField(max_length=255)
    location_confirmed = models.BooleanField(default=False)
    location_note = models.TextField(blank=True)

    # Verified Contact
    email = models.EmailField()
    github_url = models.URLField()
    github_handle = models.CharField(max_length=160)
    linkedin_url = models.URLField()
    linkedin_label = models.CharField(max_length=180)
    contact_headline = models.CharField(max_length=255)
    contact_subtext = models.TextField()

    # Résumé Summary & Truth Notices
    education_confirmed = models.BooleanField(default=False)
    education_notice = models.TextField(blank=True)
    experience_summary_note = models.TextField(blank=True)
    professional_summary = models.TextField()
    pdf_note = models.TextField(blank=True)
    certifications_note = models.TextField(blank=True)
    achievements_note = models.TextField(blank=True)
    colophon_summary = models.TextField(blank=True)
    colophon_rules = models.JSONField(default=list)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_active", "-updated_at"]
        verbose_name = "Profile Configuration"
        verbose_name_plural = "Profile Configurations"

    def __str__(self) -> str:
        return f"{self.full_name} ({self.resume_version})"


class EducationEntry(models.Model):
    profile = models.ForeignKey(ProfileConfig, on_delete=models.CASCADE, related_name="education_entries")
    institution = models.CharField(max_length=200, blank=True)
    program = models.CharField(max_length=200)
    period = models.CharField(max_length=120)
    status = models.CharField(max_length=120)
    notes = models.TextField(blank=True)
    confirmed = models.BooleanField(default=False)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]
        indexes = [models.Index(fields=["profile", "sort_order"])]
        verbose_name_plural = "Education Entries"

    def __str__(self) -> str:
        return f"{self.program} — {self.institution}"


class ExperienceItem(models.Model):
    class EntryType(models.TextChoices):
        PROJECT = "project-experience", "Project Experience"
        LEARNING = "learning-activity", "Learning Activity"
        EMPLOYMENT = "employment", "Employment"

    profile = models.ForeignKey(ProfileConfig, on_delete=models.CASCADE, related_name="experience_items")
    role = models.CharField(max_length=200)
    context = models.CharField(max_length=255)
    period = models.CharField(max_length=100)
    entry_type = models.CharField(max_length=32, choices=EntryType.choices, default=EntryType.PROJECT)
    points = models.JSONField(default=list)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]
        indexes = [models.Index(fields=["profile", "sort_order"])]

    def __str__(self) -> str:
        return self.role


class SkillGroup(models.Model):
    class CategoryKey(models.TextChoices):
        LANGUAGES = "languages", "Languages"
        FRONTEND = "frontend", "Frontend"
        BACKEND_DATA = "backendAndData", "Backend & Data"
        TOOLING = "toolingAndDevops", "Tooling & DevOps"
        DEEPENING = "currentlyDeepening", "Currently Deepening"

    profile = models.ForeignKey(ProfileConfig, on_delete=models.CASCADE, related_name="skill_groups")
    key = models.CharField(max_length=40, choices=CategoryKey.choices)
    label = models.CharField(max_length=80)
    items = models.JSONField(default=list)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]
        unique_together = [("profile", "key")]

    def __str__(self) -> str:
        return f"{self.label} ({len(self.items)})"


class Project(models.Model):
    class Category(models.TextChoices):
        PRODUCT = "product", "Product"
        OPEN_SOURCE = "open-source", "Open Source"
        EXPERIMENT = "experiment", "Experiment"

    class Status(models.TextChoices):
        VERIFIED = "verified", "Verified"
        IN_PROGRESS = "in-progress", "In Progress"
        PLANNED = "planned", "Planned"

    slug = models.SlugField(max_length=100, unique=True)
    title = models.CharField(max_length=160)
    tagline = models.CharField(max_length=240)
    description = models.TextField()
    long_description = models.TextField()
    category = models.CharField(max_length=24, choices=Category.choices, db_index=True)
    status = models.CharField(max_length=24, choices=Status.choices, db_index=True)
    status_label = models.CharField(max_length=120)
    technologies = models.JSONField(default=list)
    implemented = models.JSONField(default=list)
    in_progress = models.JSONField(default=list)
    planned = models.JSONField(default=list)
    architecture_notes = models.JSONField(default=list)
    live_url = models.CharField(max_length=255, blank=True)
    github_url = models.URLField(blank=True)
    image = models.CharField(max_length=255, blank=True)
    image_alt = models.CharField(max_length=255, blank=True)
    is_featured = models.BooleanField(default=False, db_index=True)
    sort_order = models.PositiveSmallIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["sort_order", "id"]
        indexes = [
            models.Index(fields=["category", "status"]),
            models.Index(fields=["is_featured", "sort_order"]),
        ]

    def __str__(self) -> str:
        return self.title


class Principle(models.Model):
    profile = models.ForeignKey(ProfileConfig, on_delete=models.CASCADE, related_name="principles")
    title = models.CharField(max_length=160)
    detail = models.TextField()
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]

    def __str__(self) -> str:
        return self.title


class Capability(models.Model):
    profile = models.ForeignKey(ProfileConfig, on_delete=models.CASCADE, related_name="capabilities")
    number = models.CharField(max_length=8)
    title = models.CharField(max_length=120)
    summary = models.TextField()
    project_stack = models.JSONField(default=list)
    personal_focus = models.JSONField(default=list)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]
        verbose_name_plural = "Capabilities"

    def __str__(self) -> str:
        return f"{self.number} · {self.title}"


class ApproachStep(models.Model):
    profile = models.ForeignKey(ProfileConfig, on_delete=models.CASCADE, related_name="approach_steps")
    number = models.CharField(max_length=8)
    title = models.CharField(max_length=100)
    summary = models.CharField(max_length=255)
    details = models.TextField()
    touchpoints = models.JSONField(default=list)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]

    def __str__(self) -> str:
        return f"{self.number} · {self.title}"


class NowItem(models.Model):
    profile = models.ForeignKey(ProfileConfig, on_delete=models.CASCADE, related_name="now_items")
    label = models.CharField(max_length=80)
    title = models.CharField(max_length=180)
    detail = models.TextField()
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]

    def __str__(self) -> str:
        return f"{self.label}: {self.title}"


class UseItem(models.Model):
    profile = models.ForeignKey(ProfileConfig, on_delete=models.CASCADE, related_name="use_items")
    name = models.CharField(max_length=140)
    category = models.CharField(max_length=60)
    detail = models.TextField()
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]

    def __str__(self) -> str:
        return f"{self.name} ({self.category})"


class LearningNote(models.Model):
    profile = models.ForeignKey(ProfileConfig, on_delete=models.CASCADE, related_name="learning_notes")
    note_id = models.SlugField(max_length=100, unique=True)
    tag = models.CharField(max_length=60)
    title = models.CharField(max_length=200)
    body = models.TextField()
    related_blog_slug = models.SlugField(max_length=120, blank=True)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]

    def __str__(self) -> str:
        return self.title


class FaqItem(models.Model):
    profile = models.ForeignKey(ProfileConfig, on_delete=models.CASCADE, related_name="faq_items")
    question = models.CharField(max_length=255)
    answer = models.TextField()
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]

    def __str__(self) -> str:
        return self.question


class Testimonial(models.Model):
    """Testimonials remain hidden unless explicitly marked visible=True."""

    __test__ = False

    profile = models.ForeignKey(ProfileConfig, on_delete=models.CASCADE, related_name="testimonials")
    name = models.CharField(max_length=120)
    role = models.CharField(max_length=120)
    company = models.CharField(max_length=120, blank=True)
    content = models.TextField()
    relationship = models.CharField(max_length=160)
    date_label = models.CharField(max_length=32, blank=True)
    linkedin_url = models.URLField(blank=True)
    visible = models.BooleanField(default=False, db_index=True)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]
        indexes = [models.Index(fields=["visible", "sort_order"])]

    def __str__(self) -> str:
        flag = "Visible" if self.visible else "Hidden placeholder"
        return f"{self.name} [{flag}]"
