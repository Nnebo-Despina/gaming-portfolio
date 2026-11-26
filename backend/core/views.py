from django.conf import settings
from django.contrib.auth import authenticate
from django.core.mail import send_mail
from rest_framework import generics, mixins, status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import SAFE_METHODS, BasePermission, IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.throttling import AnonRateThrottle, ScopedRateThrottle

from .models import Project, ContactMessage, Experience, Education, FAQ, SocialLink
from .serializers import (ProjectSerializer, ProjectWriteSerializer,
                          ContactMessageSerializer, ContactMessageAdminSerializer,
                          ExperienceSerializer, EducationSerializer, FAQSerializer,
                          SocialLinkSerializer)


class PublicReadAdminWrite(BasePermission):
    """Anyone can GET. Only a logged-in staff user (token or session) can add, edit or delete."""

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)


class BaseContentViewSet(viewsets.ModelViewSet):
    permission_classes = [PublicReadAdminWrite]
    pagination_class = None


# ------------------------------------------------------------------ projects
class ProjectViewSet(BaseContentViewSet):
    """
    GET    /api/projects/?category=web-dev   public
    GET    /api/projects/<id>/               public
    POST / PATCH / DELETE                    admin only (multipart, so images can be uploaded)
    """

    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        qs = Project.objects.all()
        category = self.request.query_params.get("category")
        if category:
            qs = qs.filter(category=category)
        if self.request.query_params.get("featured") == "true":
            qs = qs.filter(featured=True)
        return qs

    def get_serializer_class(self):
        if self.action in ("list", "retrieve"):
            return ProjectSerializer
        return ProjectWriteSerializer

    # Keep the media folder tidy: remove image files that are no longer used.
    def perform_update(self, serializer):
        old_image = serializer.instance.image
        old_name = old_image.name if old_image else None
        project = serializer.save()
        if old_name and old_name != project.image.name:
            old_image.storage.delete(old_name)

    def perform_destroy(self, instance):
        image = instance.image
        instance.delete()
        if image:
            image.storage.delete(image.name)


# ------------------------------------------------------------------ contact
class ContactThrottle(AnonRateThrottle):
    rate = "5/hour"  # stops spam


class ContactCreate(generics.CreateAPIView):
    """Public: the contact form posts here."""

    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageSerializer
    authentication_classes = []
    permission_classes = []
    throttle_classes = [ContactThrottle]

    def create(self, request, *args, **kwargs):
        # Honeypot: real visitors never see/fill this hidden field, bots do.
        if request.data.get("website"):
            return Response({"ok": True}, status=status.HTTP_201_CREATED)
        return super().create(request, *args, **kwargs)

    def perform_create(self, serializer):
        msg = serializer.save()
        try:  # the email is a bonus; never fail the request over it
            send_mail(
                f"New portfolio message from {msg.full_name}",
                f"{msg.details}\n\nEmail: {msg.email}\nPhone: {msg.phone}\n"
                f"Interest: {msg.interest}\nBudget: {msg.budget}\nCountry: {msg.country}",
                settings.DEFAULT_FROM_EMAIL,
                [settings.NOTIFY_EMAIL],
            )
        except Exception:
            pass


class MessageViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin,
                     mixins.UpdateModelMixin, mixins.DestroyModelMixin,
                     viewsets.GenericViewSet):
    """Admin inbox: list, open, mark read/unread, delete. No one else can see these."""

    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageAdminSerializer
    permission_classes = [IsAdminUser]
    pagination_class = None
    http_method_names = ["get", "patch", "delete", "head", "options"]


# ------------------------------------------------------------------ simple content
class ExperienceViewSet(BaseContentViewSet):
    queryset = Experience.objects.all()
    serializer_class = ExperienceSerializer


class EducationViewSet(BaseContentViewSet):
    queryset = Education.objects.all()
    serializer_class = EducationSerializer


class FAQViewSet(BaseContentViewSet):
    queryset = FAQ.objects.all()
    serializer_class = FAQSerializer


class SocialLinkViewSet(BaseContentViewSet):
    queryset = SocialLink.objects.all()
    serializer_class = SocialLinkSerializer


# ------------------------------------------------------------------ admin auth + dashboard
class AdminLogin(APIView):
    """POST {username, password} -> {token, username}. Only staff accounts get in."""

    authentication_classes = []  # a stale token in the request must not block logging in
    permission_classes = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "admin_login"

    def post(self, request):
        user = authenticate(
            username=(request.data.get("username") or "").strip(),
            password=request.data.get("password") or "",
        )
        if user is None or not user.is_staff:
            return Response({"detail": "Wrong username or password."},
                            status=status.HTTP_400_BAD_REQUEST)
        token, _ = Token.objects.get_or_create(user=user)
        return Response({"token": token.key, "username": user.get_username()})


@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_me(request):
    """Lets the dashboard check that a stored token is still valid."""
    return Response({"username": request.user.get_username()})


@api_view(["POST"])
@permission_classes([IsAdminUser])
def admin_logout(request):
    Token.objects.filter(user=request.user).delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_stats(request):
    """Numbers for the dashboard cards plus the latest messages."""
    latest = ContactMessage.objects.all()[:5]
    return Response({
        "projects": Project.objects.count(),
        "featured": Project.objects.filter(featured=True).count(),
        "messages": ContactMessage.objects.count(),
        "unread": ContactMessage.objects.filter(is_read=False).count(),
        "faqs": FAQ.objects.count(),
        "socials": SocialLink.objects.count(),
        "experience": Experience.objects.count(),
        "education": Education.objects.count(),
        "latest_messages": ContactMessageAdminSerializer(latest, many=True).data,
    })
