import secrets

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

User = get_user_model()

# In-memory token store for development. In production use cache/DB backed tokens.
_reset_tokens: dict[str, int] = {}


class PasswordResetRequestView(APIView):
    """
    POST /api/accounts/password-reset/
    Body: { "email": "user@example.com" }
    Returns the token directly (dev-friendly). In production wire up email sending.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        email = (request.data.get("email") or "").strip()
        if not email:
            return Response({"detail": "Email is required."}, status=400)

        try:
            user = User.objects.get(email__iexact=email)
        except User.DoesNotExist:
            # Return 200 regardless to avoid leaking whether email exists
            return Response({"detail": "If that email exists, a reset link has been sent."})

        token = secrets.token_urlsafe(32)
        _reset_tokens[token] = user.pk

        # In development: return the token directly in the response
        # In production: send this via email and return only the generic message
        from django.conf import settings
        if settings.DEBUG:
            return Response({
                "detail": "Reset token generated (development mode — token returned in response).",
                "token": token,
            })
        return Response({"detail": "If that email exists, a reset link has been sent."})


class PasswordResetConfirmView(APIView):
    """
    POST /api/accounts/password-reset/confirm/
    Body: { "token": "...", "password": "newpassword123" }
    """
    permission_classes = [AllowAny]

    def post(self, request):
        token = (request.data.get("token") or "").strip()
        password = (request.data.get("password") or "").strip()

        if not token or not password:
            return Response({"detail": "token and password are required."}, status=400)

        user_pk = _reset_tokens.get(token)
        if not user_pk:
            return Response({"detail": "Invalid or expired reset token."}, status=400)

        try:
            user = User.objects.get(pk=user_pk)
        except User.DoesNotExist:
            return Response({"detail": "Invalid or expired reset token."}, status=400)

        try:
            validate_password(password, user=user)
        except DjangoValidationError as exc:
            return Response({"detail": " ".join(exc.messages)}, status=400)

        user.set_password(password)
        user.save(update_fields=["password"])
        del _reset_tokens[token]

        return Response({"detail": "Password has been reset successfully. Please sign in."})
