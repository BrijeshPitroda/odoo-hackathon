"""
ViewSets for the Fleet app (Vehicle, Trip).
"""

from decimal import Decimal

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Vehicle, Trip
from .serializers import VehicleSerializer, TripSerializer


class VehicleViewSet(viewsets.ModelViewSet):
    """
    CRUD endpoints for Vehicle.

    Also provides a custom detail action:
        GET /api/vehicles/{id}/total_operational_cost/
    """

    queryset = Vehicle.objects.all()
    serializer_class = VehicleSerializer

    @action(detail=True, methods=['get'], url_path='total-operational-cost')
    def total_operational_cost(self, request, pk=None):
        """
        Return the total operational cost for a specific vehicle.

        Total = Sum(FuelLog.cost) + Sum(MaintenanceLog.cost)
        """
        vehicle = self.get_object()
        return Response(
            {
                'vehicle_id': vehicle.id,
                'vehicle_name': str(vehicle),
                'total_operational_cost': str(vehicle.total_operational_cost),
            },
            status=status.HTTP_200_OK,
        )


class TripViewSet(viewsets.ModelViewSet):
    """
    CRUD endpoints for Trip.
    """

    queryset = Trip.objects.select_related('vehicle').all()
    serializer_class = TripSerializer
