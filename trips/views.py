from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Trip
from .serializers import TripCompleteSerializer, TripSerializer
from .services import TripService


class TripViewSet(viewsets.ModelViewSet):
    queryset = Trip.objects.select_related("driver__user", "vehicle").all()
    serializer_class = TripSerializer
    permission_classes = (IsAuthenticated,)
    filterset_fields = ("status", "vehicle", "driver")
    search_fields = ("trip_number", "origin", "destination", "vehicle__registration_number", "driver__user__email")
    ordering_fields = ("created_at", "updated_at", "start_time", "end_time", "distance_km")
    ordering = ("-created_at",)

    @action(detail=True, methods=("post",), url_path="dispatch", url_name="dispatch")
    def dispatch_trip(self, request, pk=None):
        trip = TripService.dispatch(self.get_object())
        return Response(self.get_serializer(trip).data)

    @action(detail=True, methods=("post",))
    def complete(self, request, pk=None):
        serializer = TripCompleteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        trip = TripService.complete(self.get_object(), serializer.validated_data["distance_km"])
        return Response(self.get_serializer(trip).data)

    @action(detail=True, methods=("post",))
    def cancel(self, request, pk=None):
        trip = TripService.cancel(self.get_object())
        return Response(self.get_serializer(trip).data, status=status.HTTP_200_OK)
