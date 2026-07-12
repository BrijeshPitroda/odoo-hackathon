from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .models import FuelLog
from .serializers import FuelLogSerializer


class FuelLogViewSet(viewsets.ModelViewSet):
    queryset = FuelLog.objects.select_related("vehicle", "driver__user").all()
    serializer_class = FuelLogSerializer
    permission_classes = (IsAuthenticated,)
    filterset_fields = ("vehicle", "driver", "refuel_date")
    search_fields = ("vehicle__registration_number", "driver__user__email")
    ordering_fields = ("refuel_date", "cost", "liters", "odometer_reading", "created_at")
    ordering = ("-refuel_date",)
