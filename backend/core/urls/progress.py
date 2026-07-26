from django.urls import path
from ..views import progress

urlpatterns = [
    path('', progress.get_user_progress, name='get_user_progress'),
    path('<int:course_id>/', progress.get_course_progress, name='get_course_progress'),
    path('update/', progress.update_progress, name='update_progress'),
    path('reset/', progress.reset_progress, name='reset_progress'),
    path('badges/', progress.get_user_badges, name='get_user_badges'),
    path('badges/all/', progress.get_all_badges, name='get_all_badges'),
]
