from django.utils import timezone
from rest_framework import serializers

from drivers.models import Driver
from vehicles.models import Vehicle
from .models import Trip


class TripSerializer(serializers.ModelSerializer):
    driver_name = serializers.SerializerMethodField()
    vehicle_registration = serializers.CharField(source="vehicle.registration_number", read_only=True)

    class Meta:
        model = Trip
        fields = (
            "id",
            "trip_number",
            "vehicle",
            "vehicle_registration",
            "driver",
            "driver_name",
            "origin",
            "destination",
            "status",
            "cargo_weight_kg",
            "start_time",
            "end_time",
            "distance_km",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "status", "start_time", "end_time", "created_at", "updated_at")

    def get_driver_name(self, obj):
        full_name = f"{obj.driver.user.first_name} {obj.driver.user.last_name}".strip()
        return full_name or obj.driver.user.email

    def validate_trip_number(self, value):
        return value.strip().upper()

    def validate_cargo_weight_kg(self, value):
        if value <= 0:
            raise serializers.ValidationError("Cargo weight must be greater than zero.")
        return value

    def validate(self, attrs):
        vehicle = attrs.get("vehicle") or getattr(self.instance, "vehicle", None)
        driver = attrs.get("driver") or getattr(self.instance, "driver", None)
        cargo_weight = attrs.get("cargo_weight_kg") or getattr(self.instance, "cargo_weight_kg", None)

        if vehicle and vehicle.status == "retired":
            raise serializers.ValidationError({"vehicle": "Retired vehicles cannot be assigned to trips."})
        if vehicle and vehicle.status == "maintenance":
            raise serializers.ValidationError({"vehicle": "Vehicle is currently in maintenance."})
        if vehicle and vehicle.status != "available" and not self.instance:
            raise serializers.ValidationError({"vehicle": "Vehicle must be available."})
        if vehicle and cargo_weight and cargo_weight > vehicle.capacity_weight_kg:
            raise serializers.ValidationError({"cargo_weight_kg": "Cargo cannot exceed vehicle capacity."})
        if driver and driver.license_expiry < timezone.localdate():
            raise serializers.ValidationError({"driver": "Driver license is expired."})
        if driver and driver.status == "inactive":
            raise serializers.ValidationError({"driver": "Inactive drivers cannot be assigned to trips."})
        if driver and driver.status != "available" and not self.instance:
            raise serializers.ValidationError({"driver": "Driver must be available."})
        return attrs


class TripCompleteSerializer(serializers.Serializer):
    distance_km = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=0)
