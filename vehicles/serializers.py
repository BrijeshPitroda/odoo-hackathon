from datetime import date

from rest_framework import serializers

from .models import Vehicle


class VehicleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vehicle
        fields = (
            "id",
            "registration_number",
            "make",
            "model",
            "year",
            "capacity_weight_kg",
            "status",
            "fuel_type",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_registration_number(self, value):
        return value.strip().upper()

    def validate_year(self, value):
        next_year = date.today().year + 1
        if value < 1980 or value > next_year:
            raise serializers.ValidationError(f"Year must be between 1980 and {next_year}.")
        return value

    def validate_capacity_weight_kg(self, value):
        if value <= 0:
            raise serializers.ValidationError("Capacity must be greater than zero.")
        return value
