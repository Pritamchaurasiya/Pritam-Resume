from django.urls import path

from .orders import WebsiteRequestView
from .views import (
    BrowserMailReport,
    ContactInquiryView,
    NewsletterConfirmView,
    NewsletterSubscribeView,
    NewsletterUnsubscribeView,
)

urlpatterns = [
    path("mail/report/", BrowserMailReport.as_view(), name="browser-mail-report"),
    path("website-requests/", WebsiteRequestView.as_view(), name="website-requests"),
    path("contact/inquiries/", ContactInquiryView.as_view(), name="contact-inquiries"),
    path("newsletter/subscribe/", NewsletterSubscribeView.as_view(), name="newsletter-subscribe"),
    path("newsletter/confirm/<str:token>/", NewsletterConfirmView.as_view(), name="newsletter-confirm"),
    path("newsletter/unsubscribe/<str:token>/", NewsletterUnsubscribeView.as_view(), name="newsletter-unsubscribe"),
]
