from channels.generic.websocket import AsyncWebsocketConsumer
import json
from channels.db import database_sync_to_async


class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        from django.contrib.auth import get_user_model  # ✅ лениво

        self.user = self.scope.get("user")

        if not self.user or not self.user.is_authenticated:
            await self.close()
            return

        self.room_group_name = f"user_{self.user.id}"

        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, "room_group_name"):
            await self.channel_layer.group_discard(
                self.room_group_name,
                self.channel_name
            )

    async def receive(self, text_data):
        data = json.loads(text_data)

        if data.get("type") == "send_message":
            recipient_id = data.get("recipient_id")
            content = data.get("content")

            if recipient_id and content:
                message = await self.save_message(recipient_id, content)

                await self.channel_layer.group_send(
                    f"user_{recipient_id}",
                    {
                        "type": "chat_message",
                        "message": message,
                    },
                )

    async def chat_message(self, event):
        await self.send(text_data=json.dumps({
            "type": "new_message",
            "message": event["message"],
        }))

    @database_sync_to_async
    def save_message(self, recipient_id, content):
        from django.contrib.auth import get_user_model
        from .models import Message

        User = get_user_model()

        try:
            recipient = User.objects.get(id=recipient_id)

            msg = Message.objects.create(
                sender=self.user,
                recipient=recipient,
                content=content,
            )

            return {
                "id": msg.id,
                "content": msg.content,
                "timestamp": msg.timestamp.isoformat(),
            }

        except User.DoesNotExist:
            raise ValueError("Recipient not found")