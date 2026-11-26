from rest_framework import serializers

from .models import Project, ContactMessage, Experience, Education, FAQ, SocialLink

MAX_IMAGE_MB = 8


class ProjectSerializer(serializers.ModelSerializer):
    """What the public site (and the admin list) READS. camelCase keys, tags as a list."""

    figmaLink = serializers.CharField(source="figma_link", read_only=True)
    behanceLink = serializers.CharField(source="behance_link", read_only=True)
    websiteLink = serializers.CharField(source="website_link", read_only=True)
    tags = serializers.SerializerMethodField()
    image = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = ["id", "name", "description", "image", "category", "tags",
                  "figmaLink", "behanceLink", "websiteLink", "featured", "created"]

    def get_tags(self, obj):
        return [t.strip() for t in obj.tags.split(",") if t.strip()]

    def get_image(self, obj):
        if not obj.image:
            return ""
        request = self.context.get("request")
        return request.build_absolute_uri(obj.image.url) if request else obj.image.url


class ProjectWriteSerializer(serializers.ModelSerializer):
    """What the admin dashboard SENDS (multipart form). Replies in the read format."""

    class Meta:
        model = Project
        fields = ["name", "description", "image", "category", "tags",
                  "figma_link", "behance_link", "website_link", "featured"]

    def validate_image(self, image):
        if image.size > MAX_IMAGE_MB * 1024 * 1024:
            raise serializers.ValidationError(f"Image is too large (max {MAX_IMAGE_MB}MB).")
        return image

    def to_representation(self, instance):
        return ProjectSerializer(instance, context=self.context).data


class ContactMessageSerializer(serializers.ModelSerializer):
    """Public form submission: only these fields are accepted."""

    class Meta:
        model = ContactMessage
        fields = ["full_name", "email", "phone", "interest", "budget", "country", "details"]


class ContactMessageAdminSerializer(serializers.ModelSerializer):
    """Admin inbox: everything, but only is_read can be changed."""

    class Meta:
        model = ContactMessage
        fields = ["id", "full_name", "email", "phone", "interest", "budget",
                  "country", "details", "is_read", "created"]
        read_only_fields = ["id", "full_name", "email", "phone", "interest", "budget",
                            "country", "details", "created"]


class ExperienceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Experience
        fields = "__all__"

    def validate(self, data):
        start, end = data.get("start_date"), data.get("end_date")
        if start and end and end < start:
            raise serializers.ValidationError({"end_date": "End date can't be before the start date."})
        return data


class EducationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Education
        fields = "__all__"

    def validate(self, data):
        start, end = data.get("start_year"), data.get("end_year")
        if start and end and end < start:
            raise serializers.ValidationError({"end_year": "End year can't be before the start year."})
        return data


class FAQSerializer(serializers.ModelSerializer):
    class Meta:
        model = FAQ
        fields = "__all__"


class SocialLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = SocialLink
        fields = "__all__"
