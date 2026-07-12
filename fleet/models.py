"""
Fleet models: Vehicle and Trip.

Vehicle is the core entity representing a transit vehicle.
Trip represents a scheduled journey between two locations.
"""

from decimal import Decimal

from django.db import models
from django.db.models import Sum


class Vehicle(models.Model):
    """
    Represents a transit vehicle in the fleet.

    The `status` field tracks the vehicle's current operational state
    and is automatically managed by business logic in the operations app.
    """

    STATUS_CHOICES = [
        ('Available', 'Available'),
        ('On Trip', 'On Trip'),
        ('In Shop', 'In Shop'),
        ('Retired', 'Retired'),
    ]

    name = models.CharField(
        max_length=100,
        help_text="Display name of the vehicle (e.g., Bus #42).",
    )
    registration_number = models.CharField(
        max_length=50,
        unique=True,
        help_text="Unique registration / license plate number.",
    )
    vehicle_type = models.CharField(
        max_length=50,
        blank=True,
        default='',
        help_text="Type of vehicle (e.g., Bus, Mini-Bus, Van).",
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Available',
        help_text="Current operational status of the vehicle.",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']
        verbose_name = 'Vehicle'
        verbose_name_plural = 'Vehicles'

    def __str__(self):
        return f"{self.name} ({self.registration_number})"

    # ------------------------------------------------------------------
    # Computed property: Total Operational Cost
    # ------------------------------------------------------------------
    @property
    def total_operational_cost(self) -> Decimal:
        """
        Calculate the total operational cost for this vehicle.

        Total = Sum(FuelLog.cost) + Sum(MaintenanceLog.cost)
        """
        fuel_total = (
            self.fuel_logs.aggregate(total=Sum('cost'))['total']
            or Decimal('0.00')
        )
        maintenance_total = (
            self.maintenance_logs.aggregate(total=Sum('cost'))['total']
            or Decimal('0.00')
        )
        return fuel_total + maintenance_total


class Trip(models.Model):
    """
    Represents a scheduled trip / journey for a vehicle.

    This is a stub model to support the Expense FK requirement.
    """

    STATUS_CHOICES = [
        ('Scheduled', 'Scheduled'),
        ('In Progress', 'In Progress'),
        ('Completed', 'Completed'),
        ('Cancelled', 'Cancelled'),
    ]

    vehicle = models.ForeignKey(
        Vehicle,
        on_delete=models.CASCADE,
        related_name='trips',
        help_text="Vehicle assigned to this trip.",
    )
    origin = models.CharField(
        max_length=200,
        help_text="Starting location of the trip.",
    )
    destination = models.CharField(
        max_length=200,
        help_text="Destination location of the trip.",
    )
    start_date = models.DateTimeField(
        help_text="Scheduled departure date and time.",
    )
    end_date = models.DateTimeField(
        null=True,
        blank=True,
        help_text="Scheduled or actual arrival date and time.",
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Scheduled',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-start_date']
        verbose_name = 'Trip'
        verbose_name_plural = 'Trips'

    def __str__(self):
        return f"Trip {self.pk}: {self.origin} → {self.destination}"
