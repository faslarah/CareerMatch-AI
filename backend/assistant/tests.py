from unittest.mock import patch

from rest_framework.test import APITestCase


class AssistantFallbackTests(APITestCase):
    @patch.dict("os.environ", {"OPENAI_API_KEY": ""})
    @patch("matching.services.semantic_search", return_value=([], "test"))
    def test_chat_works_without_an_llm_api_key(self, _search):
        from django.contrib.auth import get_user_model

        user = get_user_model().objects.create_user(
            username="career-chat", password="N0t-common-passphrase!"
        )
        self.client.force_authenticate(user=user)
        response = self.client.post(
            "/api/assistant/chat/",
            {"message": "Find Python developer roles"},
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertIn("fallback mode", response.data["message"]["content"])
        self.assertEqual(response.data["message"]["structured_data"]["search_mode"], "test")
