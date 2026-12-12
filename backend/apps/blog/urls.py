from django.urls import path

from .views import (
    BlogPostCommentCreateView,
    BlogPostDetailView,
    BlogPostListView,
    BlogPostReactView,
    BlogPostViewCountView,
    BlogRssFeedView,
)

urlpatterns = [
    path("blog/posts/", BlogPostListView.as_view(), name="blog-post-list"),
    path("blog/posts/<slug:slug>/", BlogPostDetailView.as_view(), name="blog-post-detail"),
    path("blog/posts/<slug:slug>/view/", BlogPostViewCountView.as_view(), name="blog-post-view"),
    path("blog/posts/<slug:slug>/react/", BlogPostReactView.as_view(), name="blog-post-react"),
    path("blog/posts/<slug:slug>/comments/", BlogPostCommentCreateView.as_view(), name="blog-post-comments"),
    path("blog/feed.xml", BlogRssFeedView.as_view(), name="blog-rss-feed"),
]
