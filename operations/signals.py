"""
Django signals for the Operations app.

Handles automatic business logic when MaintenanceLog records are saved:
1. Vehicle status transitions (Active → In Shop, Completed → Available).
2. Auto-creation / update of linked Expense records.
3. Validation to prevent active maintenance on vehicles that are On Trip.
"""

import logging

from django.core.exceptions import ValidationError
from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver

from .models import MaintenanceLog, Expense

logger = logging.getLogger(__name__)


# ------------------------------------------------------------------
# PRE-SAVE: Validation
# ------------------------------------------------------------------

@receiver(pre_save, sender=MaintenanceLog)
def validate_maintenance_log(sender, instance, **kwargs):
    """
    Prevent active maintenance records from being created if the
    vehicle is currently 'On Trip'.
    """
    if instance.status == 'Active' and instance.vehicle.status == 'On Trip':
        raise ValidationError(
            "Cannot create active maintenance for a vehicle "
            "that is currently 'On Trip'."
        )


# ------------------------------------------------------------------
# POST-SAVE: Status Transitions & Auto-Expense
# ------------------------------------------------------------------

@receiver(post_save, sender=MaintenanceLog)
def handle_maintenance_status_transition(sender, instance, **kwargs):
    """
    Automatically transition the vehicle's status based on the
    maintenance log status.

    Rules:
    - Active  → Vehicle becomes 'In Shop'
    - Completed → Vehicle becomes 'Available' (unless 'Retired')
    """
    vehicle = instance.vehicle

    if instance.status == 'Active':
        if vehicle.status != 'In Shop':
            vehicle.status = 'In Shop'
            vehicle.save(update_fields=['status'])
            logger.info(
                "Vehicle %s status → 'In Shop' (maintenance #%s activated).",
                vehicle, instance.pk,
            )

    elif instance.status == 'Completed':
        if vehicle.status != 'Retired':
            vehicle.status = 'Available'
            vehicle.save(update_fields=['status'])
            logger.info(
                "Vehicle %s status → 'Available' (maintenance #%s completed).",
                vehicle, instance.pk,
            )


@receiver(post_save, sender=MaintenanceLog)
def auto_create_or_update_expense(sender, instance, created, **kwargs):
    """
    Automatically create or update an Expense record linked to this
    MaintenanceLog so that maintenance costs are centralised in the
    Expense table.

    - On creation: a new Expense is created with `other` = maintenance cost.
    - On update: the linked Expense's `other` field is updated to match.
    """
    expense, was_created = Expense.objects.update_or_create(
        maintenance_log=instance,
        defaults={
            'vehicle': instance.vehicle,
            'other': instance.cost,
        },
    )
    action = 'Created' if was_created else 'Updated'
    logger.info(
        "%s Expense #%s for MaintenanceLog #%s (cost=%s).",
        action, expense.pk, instance.pk, instance.cost,
    )
