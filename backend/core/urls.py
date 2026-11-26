from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (ContactCreate, EducationViewSet, ExperienceViewSet, FAQViewSet,
                    MessageViewSet, ProjectViewSet, SocialLinkViewSet,
                    AdminLogin, admin_logout, admin_me, admin_stats)

router = DefaultRouter()
router.register("projects", ProjectViewSet, basename="project")
router.register("messages", MessageViewSet, basename="message")
router.register("experience", ExperienceViewSet)
router.register("education", EducationViewSet)
router.register("faqs", FAQViewSet)
router.register("socials", SocialLinkViewSet)

urlpatterns = [
    path("contact/", ContactCreate.as_view()),
    path("auth/login/", AdminLogin.as_view()),
    path("auth/logout/", admin_logout),
    path("auth/me/", admin_me),
    path("admin-stats/", admin_stats),
    path("", include(router.urls)),
]
