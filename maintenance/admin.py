from django.contrib import admin

from .models import Maintenance


@admin.register(Maintenance)
class MaintenanceAdmin(admin.ModelAdmin):
    list_display = ("maintenance_number", "vehicle", "status", "start_date", "end_date", "cost")
    list_filter = ("status", "start_date")
    search_fields = ("maintenance_number", "vehicle__registration_number", "description")
