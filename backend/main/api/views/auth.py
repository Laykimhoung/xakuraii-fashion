from django.contrib.auth import authenticate, login, logout, update_session_auth_hash
from django.middleware.csrf import get_token
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from main import models
from main.api import serializers
from main.api.views.cart import get_or_create_open_basket, serialize_cart


@method_decorator(ensure_csrf_cookie, name="dispatch")
class CsrfTokenView(APIView):
    def get(self, request):
        return Response({"csrfToken": get_token(request)})


class AuthMeAPIView(APIView):
    def get(self, request):
        if request.user.is_authenticated:
            return Response(
                {
                    "authenticated": True,
                    "user": serializers.UserSerializer(request.user).data,
                }
            )
        return Response({"authenticated": False, "user": None})


class RegisterAPIView(APIView):
    def post(self, request):
        serializer = serializers.RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        guest_basket = get_or_create_open_basket(request, create=False)

        user = models.User.objects.create_user(
            email=serializer.validated_data["email"],
            password=serializer.validated_data["password"],
            first_name=serializer.validated_data.get("first_name", ""),
            last_name=serializer.validated_data.get("last_name", ""),
        )
        login(request, user)
        if guest_basket and guest_basket.user_id is None:
            guest_basket.user = user
            guest_basket.save(update_fields=["user"])
            request.session["basket_id"] = guest_basket.id

        return Response(
            {
                "user": serializers.UserSerializer(user).data,
                "cart": serialize_cart(request, guest_basket),
            },
            status=status.HTTP_201_CREATED,
        )


class LoginAPIView(APIView):
    def post(self, request):
        serializer = serializers.LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        guest_basket = getattr(request, "basket", None)
        user = authenticate(
            request,
            email=serializer.validated_data["email"],
            password=serializer.validated_data["password"],
        )
        if user is None:
            return Response(
                {"detail": "Invalid email or password."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        login(request, user)
        request.basket = guest_basket
        active_basket = get_or_create_open_basket(request, create=False)

        return Response(
            {
                "user": serializers.UserSerializer(user).data,
                "cart": serialize_cart(request, active_basket),
            }
        )


class LogoutAPIView(APIView):
    def post(self, request):
        logout(request)
        return Response({"detail": "Signed out."})


class ProfileAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        serializer = serializers.ProfileUpdateSerializer(
            request.user, data=request.data, partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializers.UserSerializer(request.user).data)


class ChangePasswordAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = serializers.ChangePasswordSerializer(
            data=request.data, context={"user": request.user}
        )
        serializer.is_valid(raise_exception=True)
        if not request.user.check_password(
            serializer.validated_data["current_password"]
        ):
            return Response(
                {"current_password": ["Current password is incorrect."]},
                status=status.HTTP_400_BAD_REQUEST,
            )
        request.user.set_password(serializer.validated_data["new_password"])
        request.user.save()
        update_session_auth_hash(request, request.user)
        return Response({"detail": "Password updated successfully."})
