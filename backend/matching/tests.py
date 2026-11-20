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
