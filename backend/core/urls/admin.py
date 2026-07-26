from django.urls import path, include
from rest_framework.routers import DefaultRouter
from ..views.admin import (
    AdminTeacherViewSet,
    AdminClassViewSet,
    DeveloperFinancialAPIViewSet,
    AdminSalaryPaymentViewSet,
    UserProfileViewSet
)

router = DefaultRouter()
router.register(r'teachers', AdminTeacherViewSet, basename='admin-teacher')
router.register(r'classes', AdminClassViewSet, basename='admin-class')
router.register(r'financial-apis', DeveloperFinancialAPIViewSet, basename='developer-financial-api')
router.register(r'salary-payments', AdminSalaryPaymentViewSet, basename='admin-salary-payment')
router.register(r'profile', UserProfileViewSet, basename='user-profile')

urlpatterns = [
    path('', include(router.urls)),
]
