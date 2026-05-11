from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from .models import Message
from .serializers import MessageSerializer

class MessageViewSet(viewsets.ModelViewSet):
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Message.objects.filter(
            Q(sender=self.request.user) | Q(recipient=self.request.user)
        )

    def perform_create(self, serializer):
        serializer.save(sender=self.request.user)

    @action(detail=False, methods=['get'])
    def conversations(self, request):
        """Получить список пользователей, с которыми есть переписка"""
        user = request.user
        # Получить уникальных собеседников
        sent_to = Message.objects.filter(sender=user).values_list('recipient', flat=True).distinct()
        received_from = Message.objects.filter(recipient=user).values_list('sender', flat=True).distinct()

        interlocutors_ids = set(sent_to) | set(received_from)
        interlocutors_ids.discard(user.id)  # Убрать себя

        from django.contrib.auth import get_user_model
        User = get_user_model()
        interlocutors = User.objects.filter(id__in=interlocutors_ids)

        return Response([{
            'id': user.id,
            'username': user.username
        } for user in interlocutors])

    @action(detail=False, methods=['get'], url_path=r'with/(?P<user_id>\d+)')
    def messages_with_user(self, request, user_id=None):
        """Получить сообщения с конкретным пользователем"""
        try:
            from django.contrib.auth import get_user_model
            User = get_user_model()
            other_user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response({'error': 'Пользователь не найден'}, status=404)

        messages = Message.objects.filter(
            (Q(sender=request.user) & Q(recipient=other_user)) |
            (Q(sender=other_user) & Q(recipient=request.user))
        ).order_by('timestamp')

        serializer = self.get_serializer(messages, many=True)
        return Response(serializer.data)