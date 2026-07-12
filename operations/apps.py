from django.apps import AppConfig


class OperationsConfig(AppConfig):
    """Configuration for the Operations application."""

    default_auto_field = 'django.db.models.BigAutoField'
    name = 'operations'
    verbose_name = 'Operations Management'

    def ready(self):
        """Import signals when the app is ready."""
        import operations.signals  # noqa: F401
