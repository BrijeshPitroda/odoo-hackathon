from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .models import Vehicle
from .serializers import VehicleSerializer


class VehicleViewSet(viewsets.ModelViewSet):
    queryset = Vehicle.objects.all()
    serializer_class = VehicleSerializer
    permission_classes = (IsAuthenticated,)
    filterset_fields = ("status", "fuel_type", "year")
    search_fields = ("registration_number", "make", "model")
    ordering_fields = ("created_at", "updated_at", "year", "capacity_weight_kg")
    ordering = ("-created_at",)
