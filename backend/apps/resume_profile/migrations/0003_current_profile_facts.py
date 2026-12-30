"""Bring an already-seeded profile up to date without overwriting Django Admin edits.

The start command only seeds an empty database, so existing rows are updated here.
Every change is conditional on the record still holding what an earlier seed wrote.
"""

from django.db import migrations, models
from django.utils import timezone

from apps.resume_profile import facts_2026_12 as facts


def update_profile(apps, schema_editor):
    db = schema_editor.connection.alias

    def rows(model_name):
        return apps.get_model("resume_profile", model_name).objects.using(db)

    profiles = rows("ProfileConfig").filter(slug="pritam-primary", full_name="Pritam Chaurasiya")
    for profile in profiles:
        changed = 0
        own = rows("ProfileConfig").filter(pk=profile.pk)
        for field, (before, after) in facts.PROFILE_TEXT.items():
            changed += own.filter(**{field: before}).update(**{field: after})
        changed += own.filter(location_value=facts.OLD_LOCATION).update(**facts.LOCATION)
        changed += own.filter(availability_value=facts.OLD_AVAILABILITY).update(
            **facts.AVAILABILITY
        )

        if rows("EducationEntry").filter(profile=profile, **facts.OLD_EDUCATION).update(
            **facts.EDUCATION
        ):
            changed += 1
            if not rows("EducationEntry").filter(profile=profile, confirmed=False).exists():
                own.update(education_confirmed=True)

        items = rows("ExperienceItem").filter(profile=profile)
        listed = items.filter(entry_type=facts.EMPLOYMENT["entry_type"]).exists() or (
            items.filter(role__icontains=facts.EMPLOYER).exists()
        )
        if not listed:
            # sort_order 0 places the job above the project entries.
            rows("ExperienceItem").create(profile=profile, sort_order=0, **facts.EMPLOYMENT)
            changed += 1

        for group in rows("SkillGroup").filter(profile=profile):
            before, after = facts.SKILLS.get(group.key, (None, None))
            if group.items == before:
                changed += rows("SkillGroup").filter(pk=group.pk).update(items=after)

        for capability in rows("Capability").filter(profile=profile):
            before, after = facts.CAPABILITIES.get(capability.number, (None, None))
            if before == (capability.title, capability.project_stack):
                changed += rows("Capability").filter(pk=capability.pk).update(**after)

        changed += (
            rows("NowItem")
            .filter(profile=profile, title=facts.OLD_OPEN_TO_TITLE)
            .update(**facts.OPEN_TO)
        )
        changed += (
            rows("FaqItem")
            .filter(profile=profile, answer=facts.OLD_FAQ_ANSWER)
            .update(answer=facts.FAQ_ANSWER)
        )

        if changed:
            # QuerySet.update() skips auto_now; the public ETag is derived from this.
            own.update(updated_at=timezone.now())


class Migration(migrations.Migration):
    dependencies = [("resume_profile", "0002_forward_deployment_profile")]
    operations = [
        migrations.AlterField(
            model_name="educationentry",
            name="institution",
            field=models.CharField(blank=True, max_length=200),
        ),
        migrations.AlterField(
            model_name="experienceitem",
            name="entry_type",
            field=models.CharField(
                choices=[
                    ("project-experience", "Project Experience"),
                    ("learning-activity", "Learning Activity"),
                    ("employment", "Employment"),
                ],
                default="project-experience",
                max_length=32,
            ),
        ),
        migrations.RunPython(update_profile, migrations.RunPython.noop),
    ]
