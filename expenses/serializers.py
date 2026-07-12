from rest_framework import serializers

from .models import Expense


class ExpenseSerializer(serializers.ModelSerializer):
    vehicle_registration = serializers.CharField(source="vehicle.registration_number", read_only=True)
    trip_number = serializers.CharField(source="trip.trip_number", read_only=True)

    class Meta:
        model = Expense
        fields = (
            "id",
            "vehicle",
            "vehicle_registration",
            "trip",
            "trip_number",
            "amount",
            "category",
            "description",
            "date",
            "created_at",
        )
        read_only_fields = ("id", "vehicle_registration", "trip_number", "created_at")

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError("Amount must be greater than zero.")
        return value

    def validate(self, attrs):
        vehicle = attrs.get("vehicle", getattr(self.instance, "vehicle", None))
        trip = attrs.get("trip", getattr(self.instance, "trip", None))
        if not vehicle and not trip:
            raise serializers.ValidationError("Expense must be linked to a vehicle or a trip.")
        if vehicle and trip and trip.vehicle_id != vehicle.id:
            raise serializers.ValidationError({"vehicle": "Vehicle must match the selected trip vehicle."})
        return attrs
