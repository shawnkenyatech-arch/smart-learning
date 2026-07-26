from django.urls import path
from ..views import courses

urlpatterns = [
    path('', courses.list_courses, name='list_courses'),
    path('<int:course_id>/', courses.course_detail, name='course_detail'),
    path('subjects/', courses.list_subjects, name='list_subjects'),
    path('lessons/<int:lesson_id>/', courses.lesson_detail, name='lesson_detail'),
    path('create/', courses.create_course, name='create_course'),
]
