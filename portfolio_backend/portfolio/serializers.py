from rest_framework import serializers
from .models import Project, Skill, Experience, About, SocialLink, SectionAnalytics, ProjectImage, CollaborationInquiry


class ProjectImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectImage
        fields = ['id', 'image', 'caption']
class ProjectSerializer(serializers.ModelSerializer):
    images = ProjectImageSerializer(many=True, read_only=True)
    class Meta:
        model = Project
        fields = "__all__"

class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = "__all__"

class CollaborationInquirySerializer(serializers.ModelSerializer):
    scope = serializers.CharField(max_length=5000, trim_whitespace=True)

    class Meta:
        model = CollaborationInquiry
        fields = '__all__'

    def validate_name(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError("Name cannot be blank.")
        return cleaned

    def validate_scope(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError("Scope cannot be blank.")
        return cleaned

class ExperienceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Experience
        fields = "__all__"


class AboutSerializer(serializers.ModelSerializer):
    class Meta:
        model = About
        fields = "__all__"


class SocialLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = SocialLink
        fields = "__all__"

class SectionAnalyticsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SectionAnalytics
        fields = "__all__"