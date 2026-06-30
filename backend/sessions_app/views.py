from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticatedOrReadOnly, IsAuthenticated
from .models import Session, Review
from .serializers import SessionSerializer, ReviewSerializer
from .permissions import IsCreatorOrReadOnly


class SessionViewSet(viewsets.ModelViewSet):
    queryset = Session.objects.all().order_by('-created_at')
    serializer_class = SessionSerializer
    permission_classes = [IsAuthenticatedOrReadOnly, IsCreatorOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(creator=self.request.user)

    @action(detail=True, methods=['get'], permission_classes=[IsAuthenticated])
    def bookings(self, request, pk=None):
        session = self.get_object()
        if session.creator != request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("You do not have permission to view bookings for this session.")
        from bookings_app.serializers import BookingReadSerializer
        bookings = session.bookings.all().order_by('-booked_at')
        serializer = BookingReadSerializer(bookings, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get', 'post'], url_path='reviews')
    def reviews(self, request, pk=None):
        session = self.get_object()
        if request.method == 'GET':
            reviews = session.reviews.all().order_by('-created_at')
            serializer = ReviewSerializer(reviews, many=True)
            return Response(serializer.data)

        # POST — create a review
        if not request.user.is_authenticated:
            return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)

        # Check user has booked this session
        has_booked = session.bookings.filter(user=request.user, status__in=['active', 'completed']).exists()
        if not has_booked:
            return Response({'error': 'You must book this session before reviewing it.'}, status=status.HTTP_403_FORBIDDEN)

        # Check not already reviewed
        if session.reviews.filter(user=request.user).exists():
            return Response({'error': 'You have already reviewed this session.'}, status=status.HTTP_400_BAD_REQUEST)

        serializer = ReviewSerializer(data=request.data)
        if serializer.is_valid():
            review = serializer.save(session=session, user=request.user)
            # Notify creator
            from accounts.models import Notification
            Notification.objects.create(
                user=session.creator,
                message=f"{request.user.name or 'A user'} left a {review.rating}★ review on \"{session.title}\"."
            )
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
