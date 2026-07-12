from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.generics import CreateAPIView, RetrieveUpdateAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model

from .serializers import (
    UserRegisterSerializer,
    UserSerializer,
    CustomTokenObtainPairSerializer
)

User = get_user_model()

class CustomTokenObtainPairView(TokenObtainPairView):
    """
    Login API: Authenticates email/password and returns Access & Refresh tokens.
    """
    serializer_class = CustomTokenObtainPairSerializer


class UserRegisterView(CreateAPIView):
    """
    Registration API: Creates new user records. Can be set to AllowAny for local testing.
    In enterprise deployments, this is typically restricted to Administrators.
    """
    queryset = User.objects.all()
    serializer_class = UserRegisterSerializer
    permission_classes = (AllowAny,)


class UserProfileView(RetrieveUpdateAPIView):
    """
    Profile API: Retrieves or updates details of the currently authenticated User.
    """
    serializer_class = UserSerializer
    permission_classes = (IsAuthenticated,)

    def get_object(self):
        # Override to fetch the logged-in user without requiring a URL PK argument
        return self.request.user


class LogoutView(APIView):
    """
    Logout API: Blacklists the client's refresh token to invalidate their session.
    """
    permission_classes = (IsAuthenticated,)

    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            if not refresh_token:
                return Response(
                    {"error": "Refresh token is required to logout."}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response(
                {"detail": "Successfully logged out. Token has been blacklisted."}, 
                status=status.HTTP_205_RESET_CONTENT
            )
        except Exception as e:
            return Response(
                {"error": "Invalid refresh token or token has already been blacklisted."}, 
                status=status.HTTP_400_BAD_REQUEST
            )
