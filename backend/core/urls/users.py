from django.urls import path
from ..views import users

urlpatterns = [
    path('', users.list_users, name='list_users'),
    path('<int:user_id>/', users.user_detail, name='user_detail'),
    path('<int:user_id>/delete/', users.delete_user, name='delete_user'),
]
