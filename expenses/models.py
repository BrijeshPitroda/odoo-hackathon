from django.db import models
from vehicles.models import Vehicle
from trips.models import Trip

class Expense(models.Model):
    """
    Model representing operational expenditures.
    Can be assigned to a specific Vehicle, specialized Trip, or general.
    """
    CATEGORY_CHOICES = (
        ('toll', 'Toll'),
        ('food', 'Food'),
        ('permit', 'Permit'),
        ('fine', 'Fine'),
        ('other', 'Other'),
    )

    vehicle = models.ForeignKey(Vehicle, on_delete=models.CASCADE, related_name='expenses', null=True, blank=True)
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name='expenses', null=True, blank=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='other')
    description = models.TextField(blank=True)
    date = models.DateField()
    
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'expenses'
        ordering = ['-date']

    def __str__(self):
        return f"Expense {self.category}: {self.amount}"
