"""
URL configuration for XakuFashion API backend.
"""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def health_check(_request):
    return JsonResponse(
        {
            "service": "XakuFashion API",
            "status": "ok",
            "api": "/api/",
            "admin": "/admin/",
        }
    )


urlpatterns = [
    path("", health_check, name="health"),
    path("admin/", admin.site.urls),
    path("api/", include("main.api.urls")),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
