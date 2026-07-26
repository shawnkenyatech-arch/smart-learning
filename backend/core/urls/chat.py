from django.urls import path
from ..views import chat

urlpatterns = [
    path('', chat.chat_with_ai, name='chat_with_ai'),
    path('explain/', chat.explain_concept, name='explain_concept'),
]
