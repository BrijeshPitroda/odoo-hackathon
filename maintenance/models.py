from django.db import models
from vehicles.models import Vehicle

class Maintenance(models.Model):
    """
    Model representing mechanical maintenance logs.
    Tracks start/end dates, costs, and statuses of service tickets.
    """
    STATUS_CHOICES = (
        ('scheduled', 'Scheduled'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    )

    maintenance_number = models.CharField(max_length=50, unique=True, db_index=True)
    vehicle = models.ForeignKey(Vehicle, on_delete=models.CASCADE, related_name='maintenances')
    description = models.TextField()
    cost = models.DecimalField(max_digits=10, decimal_places=2)
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='scheduled')
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'maintenance'
        ordering = ['-start_date']

    def __str__(self):
        return f"Maint {self.maintenance_number} - {self.vehicle.registration_number}"
