from rest_framework import serializers

from .models import Resume


class ResumeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resume
        fields = ("id", "original_name", "extracted_skills", "education", "experience", "status", "created_at")
        read_only_fields = fields


class ResumeUploadSerializer(serializers.Serializer):
    file = serializers.FileField()

    def validate_file(self, file):
        if not file.name.lower().endswith(".pdf") or file.content_type not in ("application/pdf", "application/octet-stream"):
            raise serializers.ValidationError("Upload a PDF resume.")
        if file.size == 0:
            raise serializers.ValidationError("The uploaded file is empty.")
        if file.size > 10 * 1024 * 1024:
            raise serializers.ValidationError("PDF files must be 10 MB or smaller.")
        header = file.read(5)
        file.seek(0)
        if header != b"%PDF-":
            raise serializers.ValidationError("The file is not a valid PDF.")
        return file
