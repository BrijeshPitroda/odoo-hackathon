"""
ViewSets for the Fleet app (Vehicle, Trip).
"""

from decimal import Decimal

from django.db.models import Count, Sum, Value
from django.db.models.functions import Coalesce
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from operations.models import Expense, FuelLog, MaintenanceLog

from .models import Vehicle, Trip
from .serializers import VehicleSerializer, TripSerializer, TripSummarySerializer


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


class FleetSummaryView(APIView):
    """Dashboard KPIs backed by fleet + operations models."""

    permission_classes = (IsAuthenticated,)

    def get(self, request):
        total_vehicles = Vehicle.objects.count()
        active_vehicles = Vehicle.objects.exclude(status='Retired').count()
        on_trip = Vehicle.objects.filter(status='On Trip').count()
        in_shop = Vehicle.objects.filter(status='In Shop').count()
        available = Vehicle.objects.filter(status='Available').count()
        retired = Vehicle.objects.filter(status='Retired').count()

        active_trips = Trip.objects.filter(status='In Progress').count()
        pending_trips = Trip.objects.filter(status='Scheduled').count()

        fuel_total = FuelLog.objects.aggregate(
            total=Coalesce(Sum('cost'), Value(Decimal('0')))
        )['total']
        maintenance_total = MaintenanceLog.objects.aggregate(
            total=Coalesce(Sum('cost'), Value(Decimal('0')))
        )['total']
        expense_totals = Expense.objects.aggregate(
            toll=Coalesce(Sum('toll'), Value(Decimal('0'))),
            other=Coalesce(Sum('other'), Value(Decimal('0'))),
        )

        recent_trips = Trip.objects.select_related('vehicle').order_by('-created_at')[:5]
        vehicles_by_status = (
            Vehicle.objects.values('status')
            .annotate(count=Count('id'))
            .order_by('status')
        )

        utilization = round((on_trip / active_vehicles) * 100, 1) if active_vehicles else 0

        return Response(
            {
                'vehicles': {
                    'total': total_vehicles,
                    'active': active_vehicles,
                    'available': available,
                    'on_trip': on_trip,
                    'in_shop': in_shop,
                    'retired': retired,
                },
                'trips': {
                    'active': active_trips,
                    'pending': pending_trips,
                    'completed': Trip.objects.filter(status='Completed').count(),
                    'cancelled': Trip.objects.filter(status='Cancelled').count(),
                },
                'fleet_utilization_percent': utilization,
                'operational_cost': {
                    'fuel': str(fuel_total),
                    'maintenance': str(maintenance_total),
                    'toll': str(expense_totals['toll']),
                    'other': str(expense_totals['other']),
                    'total': str(
                        fuel_total + maintenance_total + expense_totals['toll'] + expense_totals['other']
                    ),
                },
                'vehicles_by_status': list(vehicles_by_status),
                'recent_trips': TripSummarySerializer(recent_trips, many=True).data,
            }
        )
