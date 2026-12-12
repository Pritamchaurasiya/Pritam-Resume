"""Admin customization for Resume & Portfolio CMS models."""

from django.contrib import admin

from .models import (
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


class EducationInline(admin.TabularInline):
    model = EducationEntry
    extra = 0


class ExperienceInline(admin.TabularInline):
    model = ExperienceItem
    extra = 0


class SkillGroupInline(admin.TabularInline):
    model = SkillGroup
    extra = 0


@admin.register(ProfileConfig)
class ProfileConfigAdmin(admin.ModelAdmin):
    list_display = ("full_name", "resume_version", "is_active", "location_confirmed", "education_confirmed", "updated_at")
    list_filter = ("is_active", "location_confirmed", "education_confirmed")
    inlines = [EducationInline, ExperienceInline, SkillGroupInline]


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("title", "slug", "category", "status", "is_featured", "sort_order")
    list_filter = ("category", "status", "is_featured")
    search_fields = ("title", "slug", "description")
    prepopulated_fields = {"slug": ("title",)}
    list_editable = ("is_featured", "sort_order")


@admin.register(Testimonial)
class TestimonialAdmin(admin.ModelAdmin):
    list_display = ("name", "role", "relationship", "visible", "sort_order")
    list_filter = ("visible",)
    list_editable = ("visible", "sort_order")


admin.site.register([Principle, Capability, ApproachStep, NowItem, UseItem, LearningNote, FaqItem])
