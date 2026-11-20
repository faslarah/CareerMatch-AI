from django.contrib import admin

from .models import Job


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = ("title", "company", "location", "experience_level", "is_active", "created_at")
    list_filter = ("is_active", "experience_level", "employment_type")
    search_fields = ("title", "company", "description")

    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)
        from matching.services import update_job_embedding

        update_job_embedding(obj)
