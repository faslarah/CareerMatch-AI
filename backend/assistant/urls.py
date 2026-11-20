from django.urls import path

from .views import ChatView, ConversationListView

urlpatterns = [
    path("conversations/", ConversationListView.as_view(), name="conversation-list"),
    path("chat/", ChatView.as_view(), name="assistant-chat"),
]
