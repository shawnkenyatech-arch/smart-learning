from django.urls import path
from ..views import auth

urlpatterns = [
    path('register/', auth.register_user, name='register'),
    path('login/', auth.login_user, name='login'),
    path('staff/', auth.staff_login, name='staff_login'),
    path('me/', auth.get_current_user, name='current_user'),
    path('logout/', auth.logout_user, name='logout'),
]
