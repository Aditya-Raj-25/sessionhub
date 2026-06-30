from rest_framework import serializers
from .models import Session, Review


class ReviewSerializer(serializers.ModelSerializer):
    reviewer_name = serializers.ReadOnlyField(source='user.name')
    reviewer_avatar = serializers.ReadOnlyField(source='user.avatar')

    class Meta:
        model = Review
        fields = ('id', 'user', 'reviewer_name', 'reviewer_avatar', 'rating', 'comment', 'created_at')
        read_only_fields = ('id', 'user', 'reviewer_name', 'reviewer_avatar', 'created_at')


class SessionSerializer(serializers.ModelSerializer):
    creator_name = serializers.ReadOnlyField(source='creator.name')
    creator_avatar = serializers.ReadOnlyField(source='creator.avatar')
    spots_left = serializers.ReadOnlyField()
    spots_taken = serializers.ReadOnlyField()
    avg_rating = serializers.ReadOnlyField()
    review_count = serializers.ReadOnlyField()

    class Meta:
        model = Session
        fields = (
            'id', 'title', 'description', 'creator', 'creator_name', 'creator_avatar',
            'price', 'thumbnail', 'category', 'session_date', 'session_time',
            'duration_minutes', 'max_spots', 'spots_left', 'spots_taken',
            'avg_rating', 'review_count', 'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'creator', 'spots_left', 'spots_taken', 'avg_rating', 'review_count', 'created_at', 'updated_at')
