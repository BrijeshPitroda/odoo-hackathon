from django.apps import AppConfig


class FleetConfig(AppConfig):
    """Configuration for the Fleet application."""

    default_auto_field = 'django.db.models.BigAutoField'
    name = 'fleet'
    verbose_name = 'Fleet Management'
