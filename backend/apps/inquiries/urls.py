from django.urls import path

from .views import (
    ContactInquiryView,
    NewsletterConfirmView,
    NewsletterSubscribeView,
    NewsletterUnsubscribeView,
)

urlpatterns = [
    path("contact/inquiries/", ContactInquiryView.as_view(), name="contact-inquiries"),
    path("newsletter/subscribe/", NewsletterSubscribeView.as_view(), name="newsletter-subscribe"),
    path("newsletter/confirm/<str:token>/", NewsletterConfirmView.as_view(), name="newsletter-confirm"),
    path("newsletter/unsubscribe/<str:token>/", NewsletterUnsubscribeView.as_view(), name="newsletter-unsubscribe"),
]
