from django.contrib import admin

from .models import FuelLog


@admin.register(FuelLog)
class FuelLogAdmin(admin.ModelAdmin):
    list_display = ("vehicle", "driver", "liters", "cost", "odometer_reading", "refuel_date")
    list_filter = ("refuel_date", "vehicle")
    search_fields = ("vehicle__registration_number", "driver__user__email")
