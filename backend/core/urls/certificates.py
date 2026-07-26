from django.urls import path, include
from rest_framework.routers import DefaultRouter
from ..views.certificates import CertificateViewSet

router = DefaultRouter()
router.register(r'certificates', CertificateViewSet, basename='certificate')

urlpatterns = [
    path('', include(router.urls)),
]
