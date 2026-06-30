from rest_framework import serializers
from .models import Booking
from sessions_app.serializers import SessionSerializer
from accounts.serializers import UserSerializer

class BookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = ('id', 'user', 'session', 'status', 'payment_id', 'booked_at')
        read_only_fields = ('id', 'user', 'status', 'payment_id', 'booked_at')

    def validate(self, attrs):
        request = self.context.get('request')
        session = attrs.get('session')
        if request and request.user.is_authenticated:
            # Check for existing active booking
            if Booking.objects.filter(user=request.user, session=session, status='active').exists():
                raise serializers.ValidationError("You already have an active booking for this session.")
        return attrs

class BookingReadSerializer(BookingSerializer):
    session = SessionSerializer(read_only=True)
    user = UserSerializer(read_only=True)
