from django.db import transaction
from rest_framework import serializers

from .models import Maintenance


class MaintenanceSerializer(serializers.ModelSerializer):
    vehicle_registration = serializers.CharField(source="vehicle.registration_number", read_only=True)

    class Meta:
        model = Maintenance
        fields = (
            "id",
            "maintenance_number",
            "vehicle",
            "vehicle_registration",
            "description",
            "cost",
            "start_date",
            "end_date",
            "status",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_maintenance_number(self, value):
        return value.strip().upper()

    def validate_cost(self, value):
        if value < 0:
            raise serializers.ValidationError("Cost cannot be negative.")
        return value

    def validate(self, attrs):
        start_date = attrs.get("start_date") or getattr(self.instance, "start_date", None)
        end_date = attrs.get("end_date") or getattr(self.instance, "end_date", None)
        vehicle = attrs.get("vehicle") or getattr(self.instance, "vehicle", None)
        status = attrs.get("status") or getattr(self.instance, "status", "scheduled")
        if start_date and end_date and end_date < start_date:
            raise serializers.ValidationError({"end_date": "End date cannot be before start date."})
        if vehicle and not self.instance and vehicle.status in ("on_trip", "retired"):
            raise serializers.ValidationError({"vehicle": "Vehicle cannot be on trip or retired when maintenance starts."})
        if status == "completed" and not end_date:
            raise serializers.ValidationError({"end_date": "End date is required for completed maintenance."})
        return attrs

    def create(self, validated_data):
        with transaction.atomic():
            maintenance = super().create(validated_data)
            if maintenance.status in ("scheduled", "in_progress"):
                maintenance.vehicle.status = "maintenance"
                maintenance.vehicle.save(update_fields=("status", "updated_at"))
            return maintenance
