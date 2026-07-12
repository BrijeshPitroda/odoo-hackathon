"""
URL configuration for the Fleet app.
"""

from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import VehicleViewSet, TripViewSet, FleetSummaryView

router = DefaultRouter()
router.register(r'vehicles', VehicleViewSet, basename='vehicle')
router.register(r'trips', TripViewSet, basename='trip')

urlpatterns = [
    path('summary/', FleetSummaryView.as_view(), name='fleet-summary'),
    path('', include(router.urls)),
]
