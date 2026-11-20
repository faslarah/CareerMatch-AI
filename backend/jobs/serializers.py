from rest_framework import serializers

from .models import Job


class JobSerializer(serializers.ModelSerializer):
    class Meta:
        model = Job
        fields = (
            "id", "title", "company", "description", "required_skills", "experience_level",
            "location", "employment_type", "created_at",
        )
        read_only_fields = ("id", "created_at")

    def validate_required_skills(self, value):
        if not isinstance(value, list) or not all(isinstance(item, str) for item in value):
            raise serializers.ValidationError("Required skills must be a list of strings.")
        return list(dict.fromkeys(skill.strip() for skill in value if skill.strip()))


class JobCreateSerializer(JobSerializer):
    def validate(self, attrs):
        request = self.context.get("request")
        if request and not request.user.is_staff:
            raise serializers.ValidationError("Only staff users can publish jobs.")
        return attrs
