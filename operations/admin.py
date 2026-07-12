"""
Django admin registration for Operations models.
"""

from django.contrib import admin

from .models import MaintenanceLog, FuelLog, Expense


@admin.register(MaintenanceLog)
class MaintenanceLogAdmin(admin.ModelAdmin):
    list_display = ['service_type', 'vehicle', 'cost', 'date', 'status']
    list_filter = ['status', 'date']
    search_fields = ['service_type', 'vehicle__name']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(FuelLog)
class FuelLogAdmin(admin.ModelAdmin):
    list_display = ['vehicle', 'date', 'liters', 'cost']
    list_filter = ['date']
    search_fields = ['vehicle__name']
    readonly_fields = ['created_at']


@admin.register(Expense)
class ExpenseAdmin(admin.ModelAdmin):
    list_display = ['vehicle', 'toll', 'other', 'maintenance_log', 'trip', 'created_at']
    list_filter = ['created_at']
    search_fields = ['vehicle__name']
    readonly_fields = ['created_at', 'updated_at']
