import csv

from django.http import HttpResponse
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

from expenses.models import Expense
from fuel.models import FuelLog
from trips.models import Trip
from vehicles.models import Vehicle


def csv_response(filename, headers, rows):
    response = HttpResponse(content_type="text/csv")
    response["Content-Disposition"] = f'attachment; filename="{filename}"'
    writer = csv.writer(response)
    writer.writerow(headers)
    writer.writerows(rows)
    return response


class VehicleReportView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        vehicles = Vehicle.objects.all().order_by("registration_number")
        rows = [
            [v.registration_number, v.make, v.model, v.year, v.status, v.fuel_type, v.capacity_weight_kg]
            for v in vehicles
        ]
        return csv_response(
            "vehicles.csv",
            ["Registration", "Make", "Model", "Year", "Status", "Fuel Type", "Capacity KG"],
            rows,
        )


class TripReportView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        trips = Trip.objects.select_related("vehicle", "driver__user").all().order_by("-created_at")
        rows = [
            [
                trip.trip_number,
                trip.vehicle.registration_number,
                trip.driver.user.email,
                trip.origin,
                trip.destination,
                trip.status,
                trip.cargo_weight_kg,
                trip.distance_km,
            ]
            for trip in trips
        ]
        return csv_response(
            "trips.csv",
            ["Trip", "Vehicle", "Driver", "Origin", "Destination", "Status", "Cargo KG", "Distance KM"],
            rows,
        )


class FuelReportView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        logs = FuelLog.objects.select_related("vehicle", "driver__user").all().order_by("-refuel_date")
        rows = [
            [log.vehicle.registration_number, log.driver.user.email if log.driver else "", log.liters, log.cost, log.odometer_reading, log.refuel_date]
            for log in logs
        ]
        return csv_response("fuel.csv", ["Vehicle", "Driver", "Liters", "Cost", "Odometer", "Date"], rows)


class ExpenseReportView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        expenses = Expense.objects.select_related("vehicle", "trip").all().order_by("-date")
        rows = [
            [
                expense.category,
                expense.amount,
                expense.vehicle.registration_number if expense.vehicle else "",
                expense.trip.trip_number if expense.trip else "",
                expense.description,
                expense.date,
            ]
            for expense in expenses
        ]
        return csv_response("expenses.csv", ["Category", "Amount", "Vehicle", "Trip", "Description", "Date"], rows)
