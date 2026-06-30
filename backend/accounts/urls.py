from django.urls import path
from .views import (
    GoogleLoginView, GithubLoginView, UserProfileView,
    NotificationListView, NotificationMarkReadView, NotificationMarkAllReadView
)

urlpatterns = [
    path('auth/google/', GoogleLoginView.as_view(), name='google_login'),
    path('auth/github/', GithubLoginView.as_view(), name='github_login'),
    path('auth/me/', UserProfileView.as_view(), name='user_profile_me'),
    path('profile/', UserProfileView.as_view(), name='user_profile_update'),
    path('notifications/', NotificationListView.as_view(), name='notifications'),
    path('notifications/<int:pk>/read/', NotificationMarkReadView.as_view(), name='notification_read'),
    path('notifications/read-all/', NotificationMarkAllReadView.as_view(), name='notification_read_all'),
]
