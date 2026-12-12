"""Blog models syncing Portfolio MDX articles with search, reactions, views, and comments."""

from __future__ import annotations

from django.db import models


class BlogPost(models.Model):
    slug = models.SlugField(max_length=140, unique=True)
    title = models.CharField(max_length=240)
    description = models.TextField()
    body_mdx = models.TextField(blank=True)
    tags = models.JSONField(default=list)
    author = models.CharField(max_length=120, default="Pritam Chaurasiya")
    cover_image = models.CharField(max_length=255, blank=True)
    reading_time = models.CharField(max_length=40, default="3 min read")
    published = models.BooleanField(default=True, db_index=True)
    published_at = models.DateField(db_index=True)
    views_count = models.PositiveIntegerField(default=0)
    likes_count = models.PositiveIntegerField(default=0)
    bookmarks_count = models.PositiveIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-published_at", "-id"]
        indexes = [models.Index(fields=["published", "-published_at"])]

    def __str__(self) -> str:
        return self.title


class PostReaction(models.Model):
    class ReactionType(models.TextChoices):
        LIKE = "like", "Like"
        BOOKMARK = "bookmark", "Bookmark"

    post = models.ForeignKey(BlogPost, on_delete=models.CASCADE, related_name="reactions")
    visitor_hash = models.CharField(max_length=64)
    reaction_type = models.CharField(max_length=16, choices=ReactionType.choices, default=ReactionType.LIKE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = [("post", "visitor_hash", "reaction_type")]

    def __str__(self) -> str:
        return f"{self.reaction_type} on {self.post.slug}"


class PostComment(models.Model):
    post = models.ForeignKey(BlogPost, on_delete=models.CASCADE, related_name="comments")
    author_name = models.CharField(max_length=80)
    author_url = models.URLField(blank=True)
    body = models.TextField()
    is_approved = models.BooleanField(default=False, db_index=True)
    visitor_hash = models.CharField(max_length=64, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["post", "is_approved", "-created_at"])]

    def __str__(self) -> str:
        return f"Comment by {self.author_name} on {self.post.slug}"
