from django.contrib import admin

from .models import Expense


@admin.register(Expense)
class ExpenseAdmin(admin.ModelAdmin):
    list_display = ("category", "amount", "vehicle", "trip", "date")
    list_filter = ("category", "date")
    search_fields = ("vehicle__registration_number", "trip__trip_number", "description")
