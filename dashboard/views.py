from decimal import Decimal

from django.db.models import Count, DecimalField, Sum, Value
from django.db.models.functions import Coalesce
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from drivers.models import Driver
from expenses.models import Expense
from fuel.models import FuelLog
from trips.models import Trip
from vehicles.models import Vehicle


class DashboardSummaryView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        total_vehicles = Vehicle.objects.count()
        active_vehicles = Vehicle.objects.exclude(status="retired").count()
        active_trips = Trip.objects.filter(status="dispatched").count()
        fuel_totals = FuelLog.objects.aggregate(
            total_liters=Coalesce(Sum("liters"), Value(Decimal("0")), output_field=DecimalField()),
            total_cost=Coalesce(Sum("cost"), Value(Decimal("0")), output_field=DecimalField()),
        )
        trip_distance = Trip.objects.aggregate(total_distance=Coalesce(Sum("distance_km"), Value(Decimal("0")), output_field=DecimalField()))["total_distance"]
        fuel_efficiency = None
        if fuel_totals["total_liters"]:
            fuel_efficiency = round(trip_distance / fuel_totals["total_liters"], 2)

        return Response(
            {
                "vehicles": {
                    "total": total_vehicles,
                    "active": active_vehicles,
                    "available": Vehicle.objects.filter(status="available").count(),
                    "in_maintenance": Vehicle.objects.filter(status="maintenance").count(),
                    "retired": Vehicle.objects.filter(status="retired").count(),
                },
                "trips": {
                    "active": active_trips,
                    "pending": Trip.objects.filter(status="pending").count(),
                    "completed": Trip.objects.filter(status="completed").count(),
                    "cancelled": Trip.objects.filter(status="cancelled").count(),
                },
                "drivers": {
                    "available": Driver.objects.filter(status="available").count(),
                    "on_duty": Driver.objects.filter(status="on_trip").count(),
                    "inactive": Driver.objects.filter(status="inactive").count(),
                },
                "fleet_utilization_percent": round((active_trips / active_vehicles) * 100, 2) if active_vehicles else 0,
                "fuel_efficiency_km_per_liter": fuel_efficiency,
                "operational_cost": {
                    "fuel": fuel_totals["total_cost"],
                    "expenses": Expense.objects.aggregate(total=Coalesce(Sum("amount"), Value(Decimal("0")), output_field=DecimalField()))["total"],
                },
                "vehicles_by_status": Vehicle.objects.values("status").annotate(count=Count("id")).order_by("status"),
            }
        )
