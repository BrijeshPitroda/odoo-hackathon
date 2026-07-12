"""
Operations models: MaintenanceLog, FuelLog, and Expense.

These models track the operational costs and maintenance activities
for vehicles in the fleet.
"""

from django.core.exceptions import ValidationError
from django.db import models

from fleet.models import Vehicle, Trip


# ======================================================================
# MaintenanceLog
# ======================================================================

class MaintenanceLog(models.Model):
    """
    Records a maintenance event for a vehicle.

    Business rules (enforced via signals in signals.py):
    - Setting status to 'Active' transitions the vehicle to 'In Shop'.
    - Setting status to 'Completed' transitions the vehicle to 'Available'
      (unless it is 'Retired').
    - An Expense record is auto-created/updated on every save.
    """

    STATUS_CHOICES = [
        ('Active', 'Active'),
        ('Completed', 'Completed'),
    ]

    vehicle = models.ForeignKey(
        Vehicle,
        on_delete=models.CASCADE,
        related_name='maintenance_logs',
        help_text="Vehicle undergoing maintenance.",
    )
    service_type = models.CharField(
        max_length=100,
        help_text="Type of service (e.g., Oil Change, Engine Repair).",
    )
    cost = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        help_text="Cost of the maintenance service.",
    )
    date = models.DateField(
        help_text="Date the maintenance was performed or scheduled.",
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Active',
        help_text="Current status of the maintenance record.",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-date']
        verbose_name = 'Maintenance Log'
        verbose_name_plural = 'Maintenance Logs'

    def __str__(self):
        return f"{self.service_type} — {self.vehicle} ({self.date})"

    def clean(self):
        """
        Validate that active maintenance cannot be created for a vehicle
        that is currently 'On Trip'.
        """
        if self.status == 'Active' and self.vehicle.status == 'On Trip':
            raise ValidationError(
                "Cannot create active maintenance for a vehicle "
                "that is currently 'On Trip'."
            )


# ======================================================================
# FuelLog
# ======================================================================

class FuelLog(models.Model):
    """
    Records a fueling event for a vehicle.
    """

    vehicle = models.ForeignKey(
        Vehicle,
        on_delete=models.CASCADE,
        related_name='fuel_logs',
        help_text="Vehicle that was fueled.",
    )
    date = models.DateField(
        help_text="Date of fueling.",
    )
    liters = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        help_text="Amount of fuel in liters.",
    )
    cost = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        help_text="Total cost of the fuel.",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date']
        verbose_name = 'Fuel Log'
        verbose_name_plural = 'Fuel Logs'

    def __str__(self):
        return f"Fuel: {self.liters}L for {self.vehicle} ({self.date})"


# ======================================================================
# Expense
# ======================================================================

class Expense(models.Model):
    """
    Centralised expense record for a vehicle.

    Can be linked to a trip (for tolls / miscellaneous) and/or to a
    MaintenanceLog (auto-generated when maintenance is recorded).
    """

    trip = models.ForeignKey(
        Trip,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='expenses',
        help_text="Trip this expense is associated with (optional).",
    )
    vehicle = models.ForeignKey(
        Vehicle,
        on_delete=models.CASCADE,
        related_name='expenses',
        help_text="Vehicle this expense belongs to.",
    )
    toll = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0.00,
        help_text="Toll charges.",
    )
    other = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0.00,
        help_text="Other miscellaneous expenses.",
    )
    maintenance_log = models.OneToOneField(
        MaintenanceLog,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='expense',
        help_text="Linked maintenance log (auto-populated).",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Expense'
        verbose_name_plural = 'Expenses'

    def __str__(self):
        parts = [f"Expense for {self.vehicle}"]
        if self.maintenance_log:
            parts.append(f"(Maintenance: {self.maintenance_log.service_type})")
        if self.trip:
            parts.append(f"(Trip #{self.trip.pk})")
        return ' '.join(parts)
