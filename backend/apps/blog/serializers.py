"""Serializers for blog posts, reactions, and moderated comments."""

from __future__ import annotations

from django.utils.html import strip_tags
from rest_framework import serializers

from .models import BlogPost, PostComment, PostReaction


class PostCommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = PostComment
        fields = ["id", "author_name", "author_url", "body", "created_at"]


class PostCommentCreateSerializer(serializers.Serializer):
    author_name = serializers.CharField(min_length=2, max_length=80)
    author_url = serializers.URLField(required=False, allow_blank=True, default="")
    body = serializers.CharField(min_length=4, max_length=1000)
    website = serializers.CharField(required=False, allow_blank=True, write_only=True)

    def validate_author_name(self, value: str) -> str:
        cleaned = strip_tags(value).strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Name must be at least 2 characters.")
        return cleaned

    def validate_body(self, value: str) -> str:
        cleaned = strip_tags(value).strip()
        if len(cleaned) < 4:
            raise serializers.ValidationError("Comment must be at least 4 characters.")
        return cleaned


class PostReactionInputSerializer(serializers.Serializer):
    reaction_type = serializers.ChoiceField(
        choices=PostReaction.ReactionType.choices,
        default=PostReaction.ReactionType.LIKE,
    )


class BlogPostSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = BlogPost
        fields = [
            "slug",
            "title",
            "description",
            "tags",
            "author",
            "cover_image",
            "reading_time",
            "published_at",
            "views_count",
            "likes_count",
            "bookmarks_count",
        ]
