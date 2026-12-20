from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from main import forms


class ContactAPIView(APIView):
    def post(self, request):
        form = forms.ContactForm(data=request.data)
        if not form.is_valid():
            return Response(
                {
                    "detail": "Please provide your name and message.",
                    "errors": form.errors,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        form.send_mail()
        return Response(
            {"detail": "Thanks for reaching out — we've received your message."}
        )
