from django.urls import path
from ..views import quiz

urlpatterns = [
    path('generate/', quiz.generate_quiz, name='generate_quiz'),
]
