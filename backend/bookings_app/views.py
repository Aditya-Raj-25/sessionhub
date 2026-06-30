from rest_framework import viewsets, mixins, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Booking
from .serializers import BookingSerializer, BookingReadSerializer
from accounts.permissions import IsUser

class BookingViewSet(mixins.CreateModelMixin, mixins.ListModelMixin, viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # By default, a user can only see their own bookings
        return Booking.objects.filter(user=self.request.user).order_by('-booked_at')

    def get_serializer_class(self):
        if self.action == 'create':
            return BookingSerializer
        return BookingReadSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated, IsUser])
    def my(self, request):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def confirm_payment(self, request, pk=None):
        booking = self.get_object()
        if booking.user != request.user:
            return Response({'error': 'Not your booking'}, status=status.HTTP_403_FORBIDDEN)
        
        payment_id = request.data.get('payment_id')
        if not payment_id:
            return Response({'error': 'payment_id is required'}, status=status.HTTP_400_BAD_REQUEST)
            
        booking.status = 'active'
        booking.payment_id = payment_id
        booking.save()
        return Response({'status': 'Payment confirmed and booking is active.'})
