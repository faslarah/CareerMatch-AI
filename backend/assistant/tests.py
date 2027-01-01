from types import SimpleNamespace
from unittest.mock import Mock, patch

from django.test import SimpleTestCase
from rest_framework.test import APITestCase

from .services import answer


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


class AssistantToolCallTests(SimpleTestCase):
    def test_malformed_and_repeated_tool_calls_preserve_results(self):
        calls = [
            SimpleNamespace(id="bad", function=SimpleNamespace(name="search_jobs", arguments="{")),
            SimpleNamespace(id="first", function=SimpleNamespace(name="search_jobs", arguments='{"query":"Python"}')),
            SimpleNamespace(id="second", function=SimpleNamespace(name="search_jobs", arguments='{"query":"Django"}')),
        ]
        tool_reply = SimpleNamespace(
            tool_calls=calls,
            content=None,
            model_dump=lambda exclude_none: {"role": "assistant", "tool_calls": []},
        )
        final_reply = SimpleNamespace(
            tool_calls=None,
            content="Here are some roles.",
            model_dump=lambda exclude_none: {"role": "assistant", "content": "Here are some roles."},
        )
        client = Mock()
        client.chat.completions.create.side_effect = [
            SimpleNamespace(choices=[SimpleNamespace(message=tool_reply)]),
            SimpleNamespace(choices=[SimpleNamespace(message=final_reply)]),
        ]
        conversation_messages = Mock()
        conversation_messages.order_by.return_value = []
        conversation = SimpleNamespace(messages=conversation_messages)

        with patch.dict("os.environ", {"OPENAI_API_KEY": "test-key"}), \
                patch("openai.OpenAI", return_value=client), \
                patch("assistant.services.run_tool", side_effect=[{"jobs": [{"id": 1}]}, {"jobs": [{"id": 2}]}]):
            result = answer("Find developer roles", conversation, object())

        self.assertEqual([job["id"] for job in result["data"]["search_jobs"]["jobs"]], [1, 2])
        self.assertIn("invalid arguments", result["data"]["search_jobs"]["additional_results"][0]["error"])
