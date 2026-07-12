from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from .models import Trip


class TripService:
    @staticmethod
    def dispatch(trip):
        with transaction.atomic():
            trip = Trip.objects.select_for_update().select_related("driver", "vehicle").get(pk=trip.pk)
            driver = trip.driver
            vehicle = trip.vehicle

            if trip.status != "pending":
                raise ValidationError("Only pending trips can be dispatched.")
            if driver.status != "available":
                raise ValidationError("Driver must be available before dispatch.")
            if vehicle.status != "available":
                raise ValidationError("Vehicle must be available before dispatch.")
            if vehicle.status == "maintenance":
                raise ValidationError("Vehicle cannot be in maintenance.")
            if vehicle.status == "retired":
                raise ValidationError("Vehicle cannot be retired.")
            if driver.license_expiry < timezone.localdate():
                raise ValidationError("Driver license cannot be expired.")
            if trip.cargo_weight_kg > vehicle.capacity_weight_kg:
                raise ValidationError("Cargo cannot exceed vehicle capacity.")
            if Trip.objects.filter(driver=driver, status="dispatched").exclude(pk=trip.pk).exists():
                raise ValidationError("Driver is already on another active trip.")
            if Trip.objects.filter(vehicle=vehicle, status="dispatched").exclude(pk=trip.pk).exists():
                raise ValidationError("Vehicle is already on another active trip.")

            trip.status = "dispatched"
            trip.start_time = timezone.now()
            driver.status = "on_trip"
            vehicle.status = "on_trip"
            trip.save(update_fields=("status", "start_time", "updated_at"))
            driver.save(update_fields=("status", "updated_at"))
            vehicle.save(update_fields=("status", "updated_at"))
            return trip

    @staticmethod
    def complete(trip, distance_km):
        with transaction.atomic():
            trip = Trip.objects.select_for_update().select_related("driver", "vehicle").get(pk=trip.pk)
            if trip.status != "dispatched":
                raise ValidationError("Only dispatched trips can be completed.")

            trip.status = "completed"
            trip.end_time = timezone.now()
            trip.distance_km = distance_km
            trip.driver.status = "available"
            trip.vehicle.status = "available"
            trip.save(update_fields=("status", "end_time", "distance_km", "updated_at"))
            trip.driver.save(update_fields=("status", "updated_at"))
            trip.vehicle.save(update_fields=("status", "updated_at"))
            return trip

    @staticmethod
    def cancel(trip):
        with transaction.atomic():
            trip = Trip.objects.select_for_update().select_related("driver", "vehicle").get(pk=trip.pk)
            if trip.status in ("completed", "cancelled"):
                raise ValidationError("Completed or cancelled trips cannot be cancelled again.")

            was_dispatched = trip.status == "dispatched"
            trip.status = "cancelled"
            trip.end_time = timezone.now() if was_dispatched else trip.end_time
            trip.save(update_fields=("status", "end_time", "updated_at"))

            if was_dispatched:
                trip.driver.status = "available"
                trip.vehicle.status = "available"
                trip.driver.save(update_fields=("status", "updated_at"))
                trip.vehicle.save(update_fields=("status", "updated_at"))
            return trip
