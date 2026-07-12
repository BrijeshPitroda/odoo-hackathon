from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .models import Driver
from .serializers import DriverSerializer


class DriverViewSet(viewsets.ModelViewSet):
    queryset = Driver.objects.select_related("user").all()
    serializer_class = DriverSerializer
    permission_classes = (IsAuthenticated,)
    filterset_fields = ("status", "license_expiry")
    search_fields = ("license_number", "phone", "user__email", "user__first_name", "user__last_name")
    ordering_fields = ("created_at", "updated_at", "license_expiry")
    ordering = ("-created_at",)
