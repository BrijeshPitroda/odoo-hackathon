from django.utils import timezone
from rest_framework import serializers

from accounts.serializers import UserSerializer
from .models import Driver


class DriverSerializer(serializers.ModelSerializer):
    user_detail = UserSerializer(source="user", read_only=True)
    is_license_expired = serializers.SerializerMethodField()

    class Meta:
        model = Driver
        fields = (
            "id",
            "user",
            "user_detail",
            "license_number",
            "license_expiry",
            "status",
            "phone",
            "is_license_expired",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "user_detail", "is_license_expired", "created_at", "updated_at")

    def get_is_license_expired(self, obj):
        return obj.license_expiry < timezone.localdate()

    def validate_license_number(self, value):
        return value.strip().upper()

    def validate_license_expiry(self, value):
        if value < timezone.localdate():
            raise serializers.ValidationError("Driver license cannot be expired.")
        return value

    def validate(self, attrs):
        user = attrs.get("user") or getattr(self.instance, "user", None)
        if user and user.role != "driver":
            raise serializers.ValidationError({"user": "Selected user must have the driver role."})
        return attrs
