"""
URL configuration for the Operations app.
"""

from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import MaintenanceLogViewSet, FuelLogViewSet, ExpenseViewSet

router = DefaultRouter()
router.register(r'maintenance', MaintenanceLogViewSet, basename='maintenance')
router.register(r'fuel', FuelLogViewSet, basename='fuel')
router.register(r'expenses', ExpenseViewSet, basename='expense')

urlpatterns = [
    path('', include(router.urls)),
]
