"""
Django admin registration for Fleet models.
"""

from django.contrib import admin

from .models import Vehicle, Trip


@admin.register(Vehicle)
class VehicleAdmin(admin.ModelAdmin):
    list_display = ['name', 'registration_number', 'vehicle_type', 'status', 'updated_at']
    list_filter = ['status', 'vehicle_type']
    search_fields = ['name', 'registration_number']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(Trip)
class TripAdmin(admin.ModelAdmin):
    list_display = ['__str__', 'vehicle', 'status', 'start_date', 'end_date']
    list_filter = ['status']
    search_fields = ['origin', 'destination']
    readonly_fields = ['created_at', 'updated_at']
