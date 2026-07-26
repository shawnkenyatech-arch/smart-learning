from django.urls import path, include
from rest_framework.routers import DefaultRouter
from ..views.classes import ClassViewSet, LiveSessionAccessViewSet

router = DefaultRouter()
router.register(r'classes', ClassViewSet, basename='class')
router.register(r'live-sessions', LiveSessionAccessViewSet, basename='live-session')

urlpatterns = [
    path('', include(router.urls)),
]
