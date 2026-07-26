from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.views.decorators.csrf import csrf_exempt
from django.http import JsonResponse

@csrf_exempt
def health_check(request):
    return JsonResponse({"status": "healthy", "service": "teaching-academy-api"})

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('core.urls.auth')),
    path('api/users/', include('core.urls.users')),
    path('api/courses/', include('core.urls.courses')),
    path('api/progress/', include('core.urls.progress')),
    path('api/chat/', include('core.urls.chat')),
    path('api/quiz/', include('core.urls.quiz')),
    path('api/live/', include('core.urls.live')),
    path('api/admin/', include('core.urls.admin')),
    path('api/classes/', include('core.urls.classes')),
    path('api/parents/', include('core.urls.parents')),
    path('api/teachers/', include('core.urls.teachers')),
    path('api/certificates/', include('core.urls.certificates')),
    path('health/', health_check),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
