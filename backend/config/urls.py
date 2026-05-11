from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse

def health_check(request):
    return JsonResponse({"status": "ok"})

urlpatterns = [
    path('admin/', admin.site.urls),

    path('api/auth/', include('users.urls')),   
    path('api/users/', include('users.user_urls')),  

    path('api/cats/', include('cats.urls')),
    path('api/chat/', include('chat.urls')),
    path('api/health/', health_check),
]