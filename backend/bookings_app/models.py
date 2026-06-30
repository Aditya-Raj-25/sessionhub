from django.db import models
from django.contrib.auth import get_user_model
from sessions_app.models import Session

User = get_user_model()

class Booking(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending Payment'),
        ('active', 'Active'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='bookings')
    session = models.ForeignKey(Session, on_delete=models.CASCADE, related_name='bookings')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    payment_id = models.CharField(max_length=100, blank=True, null=True)
    booked_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        # Prevent a user from having multiple active bookings for the same session.
        # We will also enforce this in the views/serializers for better error messages,
        # but the database constraint is good practice (though we'd need a partial unique index
        # for just 'active' status in Postgres, Django's unique_together applies to all statuses.
        # For simplicity in this Django project, we'll enforce it purely in the serializer/view,
        # but we can add unique_together for (user, session) if they can only book it once EVER,
        # but let's allow re-booking if cancelled/completed, so we skip unique_together here).
        pass

    def __str__(self):
        return f"{self.user.name} - {self.session.title} ({self.status})"
