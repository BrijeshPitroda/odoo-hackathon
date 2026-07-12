from datetime import timedelta

from django.contrib.auth import get_user_model
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from drivers.models import Driver
from vehicles.models import Vehicle
from .models import Trip


class TripWorkflowTests(APITestCase):
    def setUp(self):
        user_model = get_user_model()
        self.dispatcher = user_model.objects.create_user(
            email="dispatcher@example.com",
            password="StrongPass123",
            role="dispatcher",
        )
        self.driver_user = user_model.objects.create_user(
            email="driver@example.com",
            password="StrongPass123",
            role="driver",
        )
        self.driver = Driver.objects.create(
            user=self.driver_user,
            license_number="LIC123",
            license_expiry=timezone.localdate() + timedelta(days=365),
            phone="9999999999",
        )
        self.vehicle = Vehicle.objects.create(
            registration_number="GJ01AB1234",
            make="Tata",
            model="Ultra",
            year=2024,
            capacity_weight_kg="12000.00",
            fuel_type="diesel",
        )
        self.trip = Trip.objects.create(
            trip_number="TRIP001",
            vehicle=self.vehicle,
            driver=self.driver,
            origin="Ahmedabad",
            destination="Surat",
            cargo_weight_kg="1000.00",
        )
        self.client.force_authenticate(self.dispatcher)

    def test_dispatch_updates_related_statuses(self):
        response = self.client.post(reverse("trip-dispatch", args=(self.trip.id,)))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.trip.refresh_from_db()
        self.driver.refresh_from_db()
        self.vehicle.refresh_from_db()
        self.assertEqual(self.trip.status, "dispatched")
        self.assertEqual(self.driver.status, "on_trip")
        self.assertEqual(self.vehicle.status, "on_trip")

    def test_complete_trip_releases_driver_and_vehicle(self):
        self.client.post(reverse("trip-dispatch", args=(self.trip.id,)))

        response = self.client.post(reverse("trip-complete", args=(self.trip.id,)), {"distance_km": "250.50"}, format="json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.trip.refresh_from_db()
        self.driver.refresh_from_db()
        self.vehicle.refresh_from_db()
        self.assertEqual(self.trip.status, "completed")
        self.assertEqual(self.driver.status, "available")
        self.assertEqual(self.vehicle.status, "available")
        self.assertEqual(str(self.trip.distance_km), "250.50")

    def test_rejects_trip_when_cargo_exceeds_capacity(self):
        response = self.client.post(
            reverse("trip-list"),
            {
                "trip_number": "TRIP002",
                "vehicle": self.vehicle.id,
                "driver": self.driver.id,
                "origin": "Ahmedabad",
                "destination": "Mumbai",
                "cargo_weight_kg": "13000.00",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("cargo_weight_kg", response.data)
