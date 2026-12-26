"""API views for blog search, engagement tracking, reactions, moderated comments, and RSS."""

from __future__ import annotations

from typing import Any
from xml.sax.saxutils import escape

from django.core.cache import cache
from django.db import transaction
from django.db.models import F, Q
from django.http import HttpResponse
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import status
from rest_framework.exceptions import NotFound
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.cache import get_namespace_version, get_or_set_versioned
from apps.core.privacy import hash_visitor
from apps.resume_profile.services import compute_digest, get_resume_payload
from apps.resume_profile.views import etag_matches, not_modified_response

from .models import BlogPost, PostComment, PostReaction
from .serializers import (
    BlogPostSummarySerializer,
    PostCommentCreateSerializer,
    PostCommentSerializer,
    PostReactionInputSerializer,
)


class BlogPostListView(APIView):
    """Search and filter published blog posts with cached read path."""

    throttle_scope = "anon"

    @extend_schema(
        operation_id="v1_blog_posts_list",
        summary="List and search published blog posts",
        responses={200: OpenApiTypes.OBJECT},
        parameters=[
            OpenApiParameter(name="q", type=str, required=False),
            OpenApiParameter(name="tag", type=str, required=False),
        ],
    )
    def get(self, request: Request) -> Response:
        q = (request.query_params.get("q") or "").strip()
        tag = (request.query_params.get("tag") or "").strip()

        def _fetch() -> dict:
            qs = BlogPost.objects.filter(published=True)
            if q:
                qs = qs.filter(Q(title__icontains=q) | Q(description__icontains=q) | Q(body_mdx__icontains=q))
            items = list(qs)
            if tag:
                tag_lower = tag.lower()
                items = [p for p in items if any(str(t).lower() == tag_lower for t in p.tags)]
            data = BlogPostSummarySerializer(items, many=True).data
            return {"count": len(data), "results": data}

        payload = get_or_set_versioned("blog", f"list:{q.lower()}:{tag.lower()}", _fetch, timeout=180)
        return Response(payload)


class BlogPostDetailView(APIView):
    """Return post engagement stats and approved comments."""

    throttle_scope = "anon"

    @extend_schema(summary="Get blog post details, stats, and approved comments", responses={200: OpenApiTypes.OBJECT})
    def get(self, request: Request, slug: str) -> Response | HttpResponse:
        def _fetch() -> dict[str, Any] | None:
            post = BlogPost.objects.filter(slug=slug, published=True).first()
            if post is None:
                return None
            approved_comments = post.comments.filter(is_approved=True)[:50]
            return {
                **BlogPostSummarySerializer(post).data,
                "comments": [dict(c) for c in PostCommentSerializer(approved_comments, many=True).data],
            }

        payload = get_or_set_versioned("blog", f"detail:{slug}", _fetch, timeout=180)
        if payload is None:
            raise NotFound(detail=f"Blog post '{slug}' not found.")

        etag = compute_digest(payload)
        cache_control = "public, max-age=60, stale-while-revalidate=300"
        if etag_matches(request, etag):
            return not_modified_response(etag, cache_control)

        response = Response(payload)
        response["ETag"] = f'"{etag}"'
        response["Cache-Control"] = cache_control
        return response


class BlogPostViewCountView(APIView):
    """Deduplicated atomic view counter."""

    throttle_scope = "analytics"

    @extend_schema(request=None, summary="Record a deduplicated post view", responses={200: OpenApiTypes.OBJECT})
    def post(self, request: Request, slug: str) -> Response:
        post = BlogPost.objects.filter(slug=slug, published=True).only("id", "views_count").first()
        if post is None:
            raise NotFound(detail=f"Blog post '{slug}' not found.")

        visitor_hash = hash_visitor(request, rotate_daily=True)
        dedup_key = f"blog_view:{slug}:{visitor_hash}"
        if cache.add(dedup_key, 1, timeout=600):
            BlogPost.objects.filter(pk=post.pk).update(views_count=F("views_count") + 1)
            post.refresh_from_db(fields=["views_count"])
        return Response({"slug": slug, "views_count": post.views_count})


class BlogPostReactView(APIView):
    """Idempotent reaction toggle (like / bookmark)."""

    throttle_scope = "blog_write"
    serializer_class = PostReactionInputSerializer

    @extend_schema(
        request=PostReactionInputSerializer,
        responses={200: OpenApiTypes.OBJECT},
        summary="Toggle like or bookmark on a blog post",
    )
    def post(self, request: Request, slug: str) -> Response:
        serializer = PostReactionInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        reaction_type = serializer.validated_data["reaction_type"]

        post = BlogPost.objects.filter(slug=slug, published=True).first()
        if post is None:
            raise NotFound(detail=f"Blog post '{slug}' not found.")

        visitor_hash = hash_visitor(request, rotate_daily=False)
        with transaction.atomic():
            existing = PostReaction.objects.filter(
                post=post, visitor_hash=visitor_hash, reaction_type=reaction_type
            ).first()
            count_field = "likes_count" if reaction_type == PostReaction.ReactionType.LIKE else "bookmarks_count"
            if existing:
                existing.delete()
                BlogPost.objects.filter(pk=post.pk, **{f"{count_field}__gt": 0}).update(
                    **{count_field: F(count_field) - 1}
                )
                active = False
            else:
                PostReaction.objects.create(post=post, visitor_hash=visitor_hash, reaction_type=reaction_type)
                BlogPost.objects.filter(pk=post.pk).update(**{count_field: F(count_field) + 1})
                active = True

        post.refresh_from_db(fields=["likes_count", "bookmarks_count"])
        return Response(
            {
                "slug": slug,
                "reaction_type": reaction_type,
                "active": active,
                "likes_count": post.likes_count,
                "bookmarks_count": post.bookmarks_count,
            }
        )


class BlogPostCommentCreateView(APIView):
    """Submit a moderated comment (pending approval by default)."""

    throttle_scope = "blog_write"
    serializer_class = PostCommentCreateSerializer

    @extend_schema(
        request=PostCommentCreateSerializer,
        responses={201: OpenApiTypes.OBJECT, 202: OpenApiTypes.OBJECT},
        summary="Submit a moderated comment",
    )
    def post(self, request: Request, slug: str) -> Response:
        post = BlogPost.objects.filter(slug=slug, published=True).first()
        if post is None:
            raise NotFound(detail=f"Blog post '{slug}' not found.")

        serializer = PostCommentCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        if (data.get("website") or "").strip():
            return Response({"status": "pending", "message": "Comment received."}, status=status.HTTP_202_ACCEPTED)

        comment = PostComment.objects.create(
            post=post,
            author_name=data["author_name"],
            author_url=data.get("author_url", ""),
            body=data["body"],
            is_approved=False,
            visitor_hash=hash_visitor(request, rotate_daily=True),
        )
        return Response(
            {
                "id": comment.id,
                "status": "pending_moderation",
                "message": "Comment submitted and queued for review.",
            },
            status=status.HTTP_201_CREATED,
        )


class BlogRssFeedView(APIView):
    """Dynamic RSS 2.0 feed generated from published blog posts."""

    throttle_scope = "anon"

    @extend_schema(summary="RSS 2.0 XML feed", responses={200: OpenApiTypes.STR})
    def get(self, request: Request) -> HttpResponse:
        resume_ver = get_namespace_version("resume_profile")

        def _build_xml() -> str:
            resume = get_resume_payload()
            site_url = "https://pritam-resume.pages.dev"
            full_name = resume.get("identity", {}).get("fullName", "Pritam Chaurasiya")
            posts = BlogPost.objects.filter(published=True)[:25]

            items_xml = []
            for post in posts:
                link = f"{site_url}/blog/{escape(post.slug)}/"
                items_xml.append(
                    "<item>"
                    f"<title>{escape(post.title)}</title>"
                    f"<link>{link}</link>"
                    f"<guid>{link}</guid>"
                    f"<description>{escape(post.description)}</description>"
                    f"<pubDate>{post.published_at.strftime('%a, %d %b %Y 00:00:00 GMT')}</pubDate>"
                    "</item>"
                )

            return (
                '<?xml version="1.0" encoding="UTF-8"?>'
                '<rss version="2.0"><channel>'
                f"<title>{escape(full_name)} — Engineering Blog</title>"
                f"<link>{site_url}/blog/</link>"
                "<description>Notes and articles on software development, Next.js, and Django.</description>"
                + "".join(items_xml)
                + "</channel></rss>"
            )

        xml = get_or_set_versioned("blog", f"rss:rv{resume_ver}", _build_xml, timeout=300)
        etag = compute_digest(xml)
        cache_control = "public, max-age=180, stale-while-revalidate=600"
        if etag_matches(request, etag):
            return not_modified_response(etag, cache_control)

        response = HttpResponse(xml, content_type="application/rss+xml; charset=utf-8")
        response["ETag"] = f'"{etag}"'
        response["Cache-Control"] = cache_control
        return response
