"""
ViewSets for the Operations app (MaintenanceLog, FuelLog, Expense).
"""

from rest_framework import viewsets

from .models import MaintenanceLog, FuelLog, Expense
from .serializers import (
    MaintenanceLogSerializer,
    FuelLogSerializer,
    ExpenseSerializer,
)


class MaintenanceLogViewSet(viewsets.ModelViewSet):
    """
    CRUD endpoints for MaintenanceLog.

    Business logic (vehicle status transitions & auto-expense creation)
    is handled automatically via Django signals on save.
    """

    queryset = MaintenanceLog.objects.select_related('vehicle').all()
    serializer_class = MaintenanceLogSerializer


class FuelLogViewSet(viewsets.ModelViewSet):
    """
    CRUD endpoints for FuelLog.
    """

    queryset = FuelLog.objects.select_related('vehicle').all()
    serializer_class = FuelLogSerializer


class ExpenseViewSet(viewsets.ModelViewSet):
    """
    CRUD endpoints for Expense.
    """

    queryset = Expense.objects.select_related(
        'vehicle', 'trip', 'maintenance_log'
    ).all()
    serializer_class = ExpenseSerializer
