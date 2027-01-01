from django.test import SimpleTestCase
from rest_framework.test import APITestCase
from unittest.mock import patch

from .services import _lexical_embedding, cosine_similarity


class EmbeddingTests(SimpleTestCase):
    def test_lexical_embedding_is_normalized_and_reproducible(self):
        first = _lexical_embedding("Python Django developer")
        second = _lexical_embedding("Python Django developer")
        self.assertEqual(first, second)
        self.assertAlmostEqual(sum(value * value for value in first) ** 0.5, 1.0)

    def test_cosine_similarity(self):
        self.assertAlmostEqual(cosine_similarity([1.0, 0.0], [1.0, 0.0]), 1.0)


class SearchHistoryTests(APITestCase):
    def test_search_is_recorded_for_the_authenticated_candidate(self):
        from django.contrib.auth import get_user_model

        user = get_user_model().objects.create_user(
            username="searcher", password="N0t-common-passphrase!"
        )
        self.client.force_authenticate(user=user)
        with patch("matching.views.semantic_search", return_value=([], "test")):
            response = self.client.get("/api/matching/search/?q=Python%20Django")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 0)
        recent = self.client.get("/api/matching/recent-searches/")
        self.assertEqual(recent.status_code, 200)
        self.assertEqual(recent.data[0]["query"], "Python Django")


class JobMatchTests(APITestCase):
    def test_job_match_is_available_independently_of_recommendation_limit(self):
        from django.contrib.auth import get_user_model

        from accounts.models import CandidateProfile
        from jobs.models import Job
        from matching.services import _lexical_embedding, job_text

        user = get_user_model().objects.create_user(
            username="job-matcher", password="N0t-common-passphrase!"
        )
        CandidateProfile.objects.create(user=user, headline="Python developer", skills=["Python"])
        jobs = [
            Job.objects.create(title=f"Role {index}", company="Example", description="Build software")
            for index in range(13)
        ]
        target = jobs[-1]
        target.required_skills = ["Python", "Django"]
        target.embedding = _lexical_embedding(job_text(target))
        target.save()
        self.client.force_authenticate(user=user)

        with patch(
            "matching.services.embed_text_with_mode",
            side_effect=lambda text: (_lexical_embedding(text), "test"),
        ):
            response = self.client.get(f"/api/matching/jobs/{target.id}/match/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["job"]["id"], target.id)
        self.assertEqual(response.data["matched_skills"], ["Python"])
        self.assertEqual(response.data["missing_skills"], ["Django"])
        self.assertGreater(response.data["score"], 0)
