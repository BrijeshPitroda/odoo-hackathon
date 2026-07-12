from django.urls import path

from .views import ExpenseReportView, FuelReportView, TripReportView, VehicleReportView

urlpatterns = [
    path("vehicles.csv", VehicleReportView.as_view(), name="vehicle-report"),
    path("trips.csv", TripReportView.as_view(), name="trip-report"),
    path("fuel.csv", FuelReportView.as_view(), name="fuel-report"),
    path("expenses.csv", ExpenseReportView.as_view(), name="expense-report"),
]
