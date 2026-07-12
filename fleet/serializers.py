"""
Serializers for the Fleet app (Vehicle, Trip).
"""

from rest_framework import serializers

from .models import Vehicle, Trip


class VehicleSerializer(serializers.ModelSerializer):
    """
    Serializer for Vehicle with a read-only total_operational_cost field.
    """

    total_operational_cost = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        read_only=True,
    )

    class Meta:
        model = Vehicle
        fields = [
            'id',
            'name',
            'registration_number',
            'vehicle_type',
            'status',
            'total_operational_cost',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class TripSummarySerializer(serializers.ModelSerializer):
    """Lightweight trip serializer for dashboard lists."""

    vehicle_name = serializers.CharField(source='vehicle.name', read_only=True)

    class Meta:
        model = Trip
        fields = ['id', 'vehicle_name', 'origin', 'destination', 'status', 'start_date']


class TripSerializer(serializers.ModelSerializer):
    """
    Serializer for Trip.
    """

    vehicle_name = serializers.CharField(
        source='vehicle.name',
        read_only=True,
    )

    class Meta:
        model = Trip
        fields = [
            'id',
            'vehicle',
            'vehicle_name',
            'origin',
            'destination',
            'start_date',
            'end_date',
            'status',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
