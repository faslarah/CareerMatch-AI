from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from .models import CandidateProfile

User = get_user_model()


class RegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    first_name = serializers.CharField(required=False, allow_blank=True)
    last_name = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ("id", "username", "email", "password", "first_name", "last_name")

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User.objects.create_user(password=password, **validated_data)
        CandidateProfile.objects.create(user=user)
        return user


class ProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)
    first_name = serializers.CharField(source="user.first_name", required=False)
    last_name = serializers.CharField(source="user.last_name", required=False)
    is_staff = serializers.BooleanField(source="user.is_staff", read_only=True)

    class Meta:
        model = CandidateProfile
        fields = (
            "username", "email", "first_name", "last_name", "is_staff",
            "headline", "location", "bio", "skills", "technologies",
            "education", "experience", "updated_at",
        )
        read_only_fields = ("updated_at", "is_staff")

    def validate_skills(self, value):
        if not isinstance(value, list) or not all(isinstance(item, str) for item in value):
            raise serializers.ValidationError("Skills must be a list of strings.")
        return list(dict.fromkeys(skill.strip() for skill in value if skill.strip()))

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        for field in ("first_name", "last_name"):
            if field in user_data:
                setattr(instance.user, field, user_data[field])
        if user_data:
            instance.user.save(update_fields=list(user_data))
        return super().update(instance, validated_data)
