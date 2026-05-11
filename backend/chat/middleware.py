from urllib.parse import parse_qs

from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from django.contrib.auth.models import AnonymousUser
from rest_framework_simplejwt.authentication import JWTAuthentication


User = get_user_model()


class JWTAuthMiddleware:
    def __init__(self, app):
        self.app = app
        self.jwt_auth = JWTAuthentication()

    async def __call__(self, scope, receive, send):
        scope["user"] = AnonymousUser()

        query_string = scope.get("query_string", b"").decode()
        params = parse_qs(query_string)

        token = params.get("token", [None])[0]

        if token:
            try:
                validated_token = self.jwt_auth.get_validated_token(token)
                user = await self.get_user(validated_token)
                scope["user"] = user
            except Exception as e:
                print("JWT WS AUTH ERROR:", e)

        return await self.app(scope, receive, send)

    @database_sync_to_async
    def get_user(self, validated_token):
        return self.jwt_auth.get_user(validated_token)