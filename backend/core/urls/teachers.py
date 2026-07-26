from django.urls import path, include
from rest_framework.routers import DefaultRouter
from ..views.teachers import TeacherDashboardViewSet, TeacherAttendanceViewSet, TeacherQuizViewSet, QuizSubmissionViewSet

router = DefaultRouter()
router.register(r'dashboard', TeacherDashboardViewSet, basename='teacher-dashboard')
router.register(r'attendance', TeacherAttendanceViewSet, basename='teacher-attendance')
router.register(r'quizzes', TeacherQuizViewSet, basename='teacher-quiz')
router.register(r'submissions', QuizSubmissionViewSet, basename='quiz-submission')

urlpatterns = [
    path('', include(router.urls)),
]
