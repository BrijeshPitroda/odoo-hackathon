from django.db import models

class Vehicle(models.Model):
    """
    Model representing fleet vehicles. Stores capacity, current status, and registration info.
    """
    FUEL_CHOICES = (
        ('diesel', 'Diesel'),
        ('petrol', 'Petrol'),
        ('electric', 'Electric'),
        ('cng', 'CNG'),
    )

    STATUS_CHOICES = (
        ('available', 'Available'),
        ('on_trip', 'On Trip'),
        ('maintenance', 'Maintenance'),
        ('retired', 'Retired'),
    )

    registration_number = models.CharField(max_length=50, unique=True, db_index=True)
    make = models.CharField(max_length=50)
    model = models.CharField(max_length=50)
    year = models.PositiveIntegerField()
    capacity_weight_kg = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        help_text="Cargo weight carrying capacity in kilograms"
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available')
    fuel_type = models.CharField(max_length=20, choices=FUEL_CHOICES, default='diesel')
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'vehicles'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.make} {self.model} ({self.registration_number})"
