from django.contrib import admin

from .models import Trip


@admin.register(Trip)
class TripAdmin(admin.ModelAdmin):
    list_display = ("trip_number", "vehicle", "driver", "origin", "destination", "status")
    list_filter = ("status", "created_at")
    search_fields = ("trip_number", "origin", "destination", "vehicle__registration_number")
