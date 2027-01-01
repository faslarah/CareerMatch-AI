from django.conf import settings
from django.db import models
from pgvector.django import VectorField


class Job(models.Model):
    EXPERIENCE_CHOICES = [
        ("internship", "Internship"),
        ("entry", "Entry level"),
        ("mid", "Mid level"),
        ("senior", "Senior"),
        ("lead", "Lead"),
    ]
    EMPLOYMENT_CHOICES = [
        ("full_time", "Full-time"),
        ("part_time", "Part-time"),
        ("contract", "Contract"),
        ("internship", "Internship"),
    ]

    title = models.CharField(max_length=180)
    company = models.CharField(max_length=180)
    description = models.TextField()
    required_skills = models.JSONField(default=list, blank=True)
    experience_level = models.CharField(max_length=20, choices=EXPERIENCE_CHOICES, default="entry")
    location = models.CharField(max_length=180, blank=True)
    employment_type = models.CharField(max_length=20, choices=EMPLOYMENT_CHOICES, default="full_time")
    is_active = models.BooleanField(default=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    embedding = VectorField(dimensions=384, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["is_active", "experience_level"])]

    def __str__(self):
        return f"{self.title} at {self.company}"


class SavedJob(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="saved_jobs")
    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name="saves")
    saved_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "job")
        ordering = ["-saved_at"]
        indexes = [models.Index(fields=["user", "job"])]

    def __str__(self):
        return f"{self.user.username} saved {self.job.title}"
