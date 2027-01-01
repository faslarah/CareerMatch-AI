from django.shortcuts import get_object_or_404
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import CandidateProfile
from jobs.models import Job
from jobs.serializers import JobSerializer
from jobs.views import filtered_jobs

from .models import SearchHistory
from .serializers import MatchSerializer
from .services import match_job, rank_jobs, semantic_search


class RecommendationsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile, _ = CandidateProfile.objects.get_or_create(user=request.user)
        rows = rank_jobs(profile)
        return Response({"results": MatchSerializer(rows, many=True).data})


class JobMatchView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        job = get_object_or_404(Job, pk=pk, is_active=True)
        profile, _ = CandidateProfile.objects.get_or_create(user=request.user)
        return Response(MatchSerializer(match_job(profile, job)).data)


class SearchView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        query = request.query_params.get("q", "").strip()
        if not query:
            return Response({"detail": "A search query is required."}, status=400)
        filters = {
            key: request.query_params.get(key)
            for key in ("location", "experience_level", "employment_type")
            if request.query_params.get(key)
        }
        try:
            page = int(request.query_params.get("page", 1))
            page_size = int(request.query_params.get("page_size", 12))
        except ValueError:
            return Response({"detail": "page and page_size must be integers."}, status=400)
        if page < 1 or page_size < 1:
            return Response({"detail": "page and page_size must be positive."}, status=400)
        page_size = min(50, page_size)
        offset = (page - 1) * page_size
        count = filtered_jobs(filters).filter(embedding__isnull=False).count()
        rows, mode = semantic_search(query, filters, limit=page_size, offset=offset)
        if page == 1:
            SearchHistory.objects.create(user=request.user, query=query)
        profile, _ = CandidateProfile.objects.get_or_create(user=request.user)
        skills = {skill.casefold() for skill in profile.skills}
        results = []
        for job, similarity in rows:
            required = {skill.casefold() for skill in job.required_skills}
            matched = [skill for skill in job.required_skills if skill.casefold() in skills]
            missing = [skill for skill in job.required_skills if skill.casefold() not in skills]
            skill_ratio = len(matched) / len(required) if required else 0
            results.append(
                {
                    "job": JobSerializer(job).data,
                    "score": round(max(0, min(100, (similarity * 0.65 + skill_ratio * 0.35) * 100))),
                    "semantic_similarity": round(similarity, 4),
                    "matched_skills": matched,
                    "missing_skills": missing,
                    "explanation": f"Relevant to your query; {len(matched)} of {len(required)} listed skills match your profile.",
                    "search_mode": mode,
                }
            )
        return Response(
            {
                "results": results,
                "count": count,
                "page": page,
                "page_size": page_size,
                "query": query,
                "search_mode": mode,
            }
        )


class RecentSearchesView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        searches = SearchHistory.objects.filter(user=request.user).values("id", "query", "created_at")[:8]
        return Response(list(searches))
