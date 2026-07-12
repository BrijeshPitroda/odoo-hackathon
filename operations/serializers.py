"""
Serializers for the Operations app (MaintenanceLog, FuelLog, Expense).
"""

from rest_framework import serializers

from .models import MaintenanceLog, FuelLog, Expense


class MaintenanceLogSerializer(serializers.ModelSerializer):
    """
    Serializer for MaintenanceLog.

    Includes validation to prevent creating active maintenance
    records for vehicles that are currently 'On Trip'.
    """

    vehicle_name = serializers.CharField(
        source='vehicle.__str__',
        read_only=True,
    )

    class Meta:
        model = MaintenanceLog
        fields = [
            'id',
            'vehicle',
            'vehicle_name',
            'service_type',
            'cost',
            'date',
            'status',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate(self, attrs):
        """
        Prevent active maintenance if the vehicle is currently 'On Trip'.
        """
        vehicle = attrs.get('vehicle') or self.instance.vehicle
        status = attrs.get('status', 'Active')

        if status == 'Active' and vehicle.status == 'On Trip':
            raise serializers.ValidationError(
                "Cannot create active maintenance for a vehicle "
                "that is currently 'On Trip'."
            )
        return attrs


class FuelLogSerializer(serializers.ModelSerializer):
    """
    Serializer for FuelLog.
    """

    vehicle_name = serializers.CharField(
        source='vehicle.__str__',
        read_only=True,
    )

    class Meta:
        model = FuelLog
        fields = [
            'id',
            'vehicle',
            'vehicle_name',
            'date',
            'liters',
            'cost',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class ExpenseSerializer(serializers.ModelSerializer):
    """
    Serializer for Expense.
    """

    vehicle_name = serializers.CharField(
        source='vehicle.__str__',
        read_only=True,
    )
    maintenance_service_type = serializers.CharField(
        source='maintenance_log.service_type',
        read_only=True,
        default=None,
    )

    class Meta:
        model = Expense
        fields = [
            'id',
            'trip',
            'vehicle',
            'vehicle_name',
            'toll',
            'other',
            'maintenance_log',
            'maintenance_service_type',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
