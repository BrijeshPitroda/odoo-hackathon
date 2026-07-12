from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .models import Expense
from .serializers import ExpenseSerializer


class ExpenseViewSet(viewsets.ModelViewSet):
    queryset = Expense.objects.select_related("vehicle", "trip").all()
    serializer_class = ExpenseSerializer
    permission_classes = (IsAuthenticated,)
    filterset_fields = ("category", "vehicle", "trip", "date")
    search_fields = ("vehicle__registration_number", "trip__trip_number", "description")
    ordering_fields = ("date", "amount", "created_at")
    ordering = ("-date",)
