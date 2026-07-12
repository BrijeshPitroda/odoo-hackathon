from django.db import models
from vehicles.models import Vehicle
from drivers.models import Driver

class FuelLog(models.Model):
    """
    Model representing Fuel Transactions.
    Tracks volume, costs, odometer parameters, and logs driving staff.
    """
    vehicle = models.ForeignKey(Vehicle, on_delete=models.CASCADE, related_name='fuel_logs')
    driver = models.ForeignKey(Driver, on_delete=models.SET_NULL, null=True, related_name='fuel_logs')
    liters = models.DecimalField(max_digits=8, decimal_places=2)
    cost = models.DecimalField(max_digits=10, decimal_places=2)
    odometer_reading = models.DecimalField(max_digits=10, decimal_places=2)
    refuel_date = models.DateTimeField()
    receipt_image = models.ImageField(upload_to='receipts/', null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'fuel_logs'
        ordering = ['-refuel_date']

    def __str__(self):
        return f"Fuel for {self.vehicle.registration_number} on {self.refuel_date.date()}"
