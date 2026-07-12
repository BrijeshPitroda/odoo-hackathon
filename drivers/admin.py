from django.contrib import admin

from .models import Driver


@admin.register(Driver)
class DriverAdmin(admin.ModelAdmin):
    list_display = ("user", "license_number", "license_expiry", "status", "phone")
    list_filter = ("status", "license_expiry")
    search_fields = ("license_number", "phone", "user__email")
