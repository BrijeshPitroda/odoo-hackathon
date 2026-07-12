from rest_framework import serializers

from .models import FuelLog


class FuelLogSerializer(serializers.ModelSerializer):
    vehicle_registration = serializers.CharField(source="vehicle.registration_number", read_only=True)
    driver_email = serializers.CharField(source="driver.user.email", read_only=True)
    cost_per_liter = serializers.SerializerMethodField()

    class Meta:
        model = FuelLog
        fields = (
            "id",
            "vehicle",
            "vehicle_registration",
            "driver",
            "driver_email",
            "liters",
            "cost",
            "cost_per_liter",
            "odometer_reading",
            "refuel_date",
            "receipt_image",
            "created_at",
        )
        read_only_fields = ("id", "vehicle_registration", "driver_email", "cost_per_liter", "created_at")

    def get_cost_per_liter(self, obj):
        if not obj.liters:
            return None
        return round(obj.cost / obj.liters, 2)

    def validate_liters(self, value):
        if value <= 0:
            raise serializers.ValidationError("Liters must be greater than zero.")
        return value

    def validate_cost(self, value):
        if value <= 0:
            raise serializers.ValidationError("Cost must be greater than zero.")
        return value

    def validate_odometer_reading(self, value):
        if value < 0:
            raise serializers.ValidationError("Odometer reading cannot be negative.")
        return value
