from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Vehicle


class VehicleApiTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            email="fleet@example.com",
            password="StrongPass123",
            role="fleet_manager",
        )
        self.client.force_authenticate(self.user)

    def test_create_vehicle_normalizes_registration_number(self):
        response = self.client.post(
            reverse("vehicle-list"),
            {
                "registration_number": " gj01ab1234 ",
                "make": "Tata",
                "model": "Ultra",
                "year": 2024,
                "capacity_weight_kg": "12000.00",
                "fuel_type": "diesel",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["registration_number"], "GJ01AB1234")

    def test_rejects_invalid_capacity(self):
        response = self.client.post(
            reverse("vehicle-list"),
            {
                "registration_number": "GJ01AB9999",
                "make": "Tata",
                "model": "Ultra",
                "year": 2024,
                "capacity_weight_kg": "0.00",
                "fuel_type": "diesel",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("capacity_weight_kg", response.data)

    def test_search_vehicle_by_registration(self):
        Vehicle.objects.create(
            registration_number="GJ01AB1234",
            make="Tata",
            model="Ultra",
            year=2024,
            capacity_weight_kg="12000.00",
            fuel_type="diesel",
        )

        response = self.client.get(reverse("vehicle-list"), {"search": "AB1234"})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
