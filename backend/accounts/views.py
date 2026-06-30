from rest_framework import status, generics
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth import get_user_model
from google.oauth2 import id_token
from google.auth.transport import requests as google_requests
from .serializers import UserSerializer, CustomTokenObtainPairSerializer
from .models import Notification
import os
import requests

User = get_user_model()

def get_tokens_for_user(user):
    refresh = CustomTokenObtainPairSerializer.get_token(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }

class GoogleLoginView(APIView):
    def post(self, request):
        token = request.data.get('token')
        role = request.data.get('role', 'user')
        if not token:
            return Response({'error': 'Token is required'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            idinfo = id_token.verify_oauth2_token(token, google_requests.Request(), os.environ.get('GOOGLE_OAUTH_CLIENT_ID'))
            email = idinfo['email']
            name = idinfo.get('name', '')
            avatar = idinfo.get('picture', '')
            user, created = User.objects.get_or_create(email=email, defaults={
                'username': email, 'name': name, 'avatar': avatar, 'role': role
            })
            if created:
                Notification.objects.create(user=user, message=f"Welcome to SessionHub, {name or 'Seeker'}! 🎉 Explore sessions and begin your journey.")
            tokens = get_tokens_for_user(user)
            return Response(tokens)
        except ValueError:
            return Response({'error': 'Invalid token'}, status=status.HTTP_400_BAD_REQUEST)

class GithubLoginView(APIView):
    def post(self, request):
        code = request.data.get('code')
        role = request.data.get('role', 'user')
        if not code:
            return Response({'error': 'Code is required'}, status=status.HTTP_400_BAD_REQUEST)
        client_id = os.environ.get('GITHUB_OAUTH_CLIENT_ID')
        client_secret = os.environ.get('GITHUB_OAUTH_CLIENT_SECRET')
        token_res = requests.post(
            'https://github.com/login/oauth/access_token',
            data={'client_id': client_id, 'client_secret': client_secret, 'code': code},
            headers={'Accept': 'application/json'}
        )
        token_data = token_res.json()
        access_token = token_data.get('access_token')
        if not access_token:
            return Response({'error': 'Failed to get access token from Github'}, status=status.HTTP_400_BAD_REQUEST)
        user_res = requests.get('https://api.github.com/user', headers={'Authorization': f'token {access_token}'})
        user_data = user_res.json()
        emails_res = requests.get('https://api.github.com/user/emails', headers={'Authorization': f'token {access_token}'})
        emails_data = emails_res.json()
        primary_email = next((e['email'] for e in emails_data if e.get('primary')), None)
        if not primary_email:
            return Response({'error': 'No primary email found on Github'}, status=status.HTTP_400_BAD_REQUEST)
        name = user_data.get('name', user_data.get('login', ''))
        avatar = user_data.get('avatar_url', '')
        user, created = User.objects.get_or_create(email=primary_email, defaults={
            'username': primary_email, 'name': name, 'avatar': avatar, 'role': role
        })
        if created:
            Notification.objects.create(user=user, message=f"Welcome to SessionHub, {name or 'Seeker'}! 🎉 Explore sessions and begin your journey.")
        tokens = get_tokens_for_user(user)
        return Response(tokens)

class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]
    def get_object(self):
        return self.request.user


# ── Notifications ─────────────────────────────────────────────────────────────

class NotificationListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from .serializers import NotificationSerializer
        notifs = request.user.notifications.all()[:20]
        return Response(NotificationSerializer(notifs, many=True).data)

class NotificationMarkReadView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        try:
            notif = request.user.notifications.get(pk=pk)
            notif.is_read = True
            notif.save()
            return Response({'status': 'marked read'})
        except Notification.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)

class NotificationMarkAllReadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        request.user.notifications.filter(is_read=False).update(is_read=True)
        return Response({'status': 'all marked read'})
