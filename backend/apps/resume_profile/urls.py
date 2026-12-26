from django.urls import path

from .views import (
    JsonResumeView,
    PortfolioDetailView,
    ProjectDetailView,
    ProjectListView,
    ResumeDetailView,
    ResumePdfView,
    ResumeQrView,
    ResumeTextView,
)

urlpatterns = [
    path("portfolio/", PortfolioDetailView.as_view(), name="portfolio-detail"),
    path("resume/", ResumeDetailView.as_view(), name="resume-detail"),
    path("resume/pdf/", ResumePdfView.as_view(), name="resume-pdf"),
    path("resume/qr/", ResumeQrView.as_view(), name="resume-qr"),
    path("resume/txt/", ResumeTextView.as_view(), name="resume-txt"),
    path("resume/json-resume/", JsonResumeView.as_view(), name="resume-json-resume"),
    path("projects/", ProjectListView.as_view(), name="project-list"),
    path("projects/<slug:slug>/", ProjectDetailView.as_view(), name="project-detail"),
]
