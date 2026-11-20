from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Conversation, Message
from .serializers import ChatInputSerializer, ConversationSerializer
from .services import answer


class ConversationListView(generics.ListAPIView):
    serializer_class = ConversationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Conversation.objects.filter(user=self.request.user).prefetch_related("messages")


class ChatView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChatInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        conversation_id = serializer.validated_data.get("conversation_id")
        if conversation_id:
            conversation = Conversation.objects.filter(user=request.user, pk=conversation_id).first()
            if not conversation:
                return Response({"detail": "Conversation not found."}, status=status.HTTP_404_NOT_FOUND)
        else:
            conversation = Conversation.objects.create(user=request.user)

        user_text = serializer.validated_data["message"]
        Message.objects.create(conversation=conversation, role="user", content=user_text)
        if not conversation.title:
            conversation.title = user_text[:80]
            conversation.save(update_fields=["title", "updated_at"])
        try:
            result = answer(user_text, conversation, request.user)
        except RuntimeError as exc:
            return Response({"detail": str(exc), "conversation_id": conversation.id}, status=503)
        assistant_message = Message.objects.create(
            conversation=conversation,
            role="assistant",
            content=result["text"],
            structured_data=result.get("data", {}),
        )
        return Response(
            {
                "conversation_id": conversation.id,
                "message": {
                    "id": assistant_message.id,
                    "role": assistant_message.role,
                    "content": assistant_message.content,
                    "structured_data": assistant_message.structured_data,
                    "created_at": assistant_message.created_at,
                },
            },
            status=status.HTTP_201_CREATED,
        )
