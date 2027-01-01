from django.db import models
from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Job, SavedJob
from .serializers import JobCreateSerializer, JobSerializer


def filtered_jobs(params):
    queryset = Job.objects.filter(is_active=True)
    for key in ("location", "experience_level", "employment_type"):
        value = params.get(key)
        if value:
            queryset = queryset.filter(**{f"{key}__icontains" if key == "location" else key: value})
    query = params.get("q", "").strip()
    if query:
        queryset = queryset.filter(
            Q(title__icontains=query) | Q(company__icontains=query) | Q(description__icontains=query)
        )
    return queryset


class JobListCreateView(generics.ListCreateAPIView):
    serializer_class = JobSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAdminUser()]
        return [AllowAny()]

    def get_queryset(self):
        return filtered_jobs(self.request.query_params)

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        if page is not None:
            return self.get_paginated_response(self.get_serializer(page, many=True).data)
        return Response(self.get_serializer(queryset, many=True).data)

    def create(self, request, *args, **kwargs):
        serializer = JobCreateSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        job = serializer.save(created_by=request.user)
        from matching.services import update_job_embedding

        update_job_embedding(job)
        return Response(JobSerializer(job).data, status=201)


class JobDetailView(generics.RetrieveAPIView):
    serializer_class = JobSerializer
    permission_classes = [AllowAny]
    queryset = Job.objects.filter(is_active=True)


class JobSearchView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        from matching.services import semantic_search

        query = request.query_params.get("q", "").strip()
        if not query:
            return Response({"detail": "Provide a natural-language query in the q parameter."}, status=400)
        filters = {
            key: request.query_params.get(key)
            for key in ("location", "experience_level", "employment_type")
            if request.query_params.get(key)
        }
        try:
            page = max(1, int(request.query_params.get("page", 1)))
            page_size = min(50, max(1, int(request.query_params.get("page_size", 12))))
        except ValueError:
            return Response({"detail": "page and page_size must be integers."}, status=400)
        count = filtered_jobs(filters).filter(embedding__isnull=False).count()
        results, mode = semantic_search(query, filters, limit=page_size, offset=(page - 1) * page_size)
        serialized = JobSerializer([job for job, _score in results], many=True).data
        scores = {str(job.id): round(score, 4) for job, score in results}
        return Response(
            {
                "results": serialized,
                "scores": scores,
                "search_mode": mode,
                "query": query,
                "count": count,
                "page": page,
                "page_size": page_size,
            }
        )


class JobPublicDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, pk):
        return Response(JobSerializer(get_object_or_404(Job, pk=pk, is_active=True)).data)


# ── Saved Jobs ─────────────────────────────────────────────────────────────────

class SavedJobListView(APIView):
    """GET /api/jobs/saved/ — list all saved jobs for the authenticated user."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        saved = SavedJob.objects.filter(user=request.user).select_related("job")
        jobs = [item.job for item in saved]
        return Response({"results": JobSerializer(jobs, many=True).data})


class SavedJobToggleView(APIView):
    """
    POST   /api/jobs/<pk>/save/  — save a job
    DELETE /api/jobs/<pk>/save/  — unsave a job
    GET    /api/jobs/<pk>/save/  — check if job is saved
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        job = get_object_or_404(Job, pk=pk, is_active=True)
        saved = SavedJob.objects.filter(user=request.user, job=job).exists()
        return Response({"saved": saved})

    def post(self, request, pk):
        job = get_object_or_404(Job, pk=pk, is_active=True)
        _, created = SavedJob.objects.get_or_create(user=request.user, job=job)
        return Response({"saved": True, "created": created}, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)

    def delete(self, request, pk):
        job = get_object_or_404(Job, pk=pk, is_active=True)
        SavedJob.objects.filter(user=request.user, job=job).delete()
        return Response({"saved": False})
