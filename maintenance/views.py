from django.db import transaction
from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Maintenance
from .serializers import MaintenanceSerializer


class MaintenanceViewSet(viewsets.ModelViewSet):
    queryset = Maintenance.objects.select_related("vehicle").all()
    serializer_class = MaintenanceSerializer
    permission_classes = (IsAuthenticated,)
    filterset_fields = ("status", "vehicle", "start_date")
    search_fields = ("maintenance_number", "vehicle__registration_number", "description")
    ordering_fields = ("start_date", "end_date", "cost", "created_at")
    ordering = ("-start_date",)

    @action(detail=True, methods=("post",))
    def close(self, request, pk=None):
        with transaction.atomic():
            maintenance = Maintenance.objects.select_for_update().select_related("vehicle").get(pk=self.get_object().pk)
            maintenance.status = "completed"
            maintenance.end_date = maintenance.end_date or timezone.localdate()
            maintenance.save(update_fields=("status", "end_date", "updated_at"))
            if maintenance.vehicle.status == "maintenance":
                maintenance.vehicle.status = "available"
                maintenance.vehicle.save(update_fields=("status", "updated_at"))
        return Response(self.get_serializer(maintenance).data)
