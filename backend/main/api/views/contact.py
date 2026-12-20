import logging

from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from main import forms, models

logger = logging.getLogger(__name__)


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

        topic, message_body = form.parsed_topic_and_message()
        saved = models.ContactMessage.objects.create(
            name=form.cleaned_data["name"].strip(),
            email=(form.cleaned_data.get("email") or "").strip(),
            topic=topic,
            message=message_body,
        )

        try:
            form.send_mail()
        except Exception as exc:
            logger.warning(
                "Saved contact message #%s, but email notification failed: %s",
                saved.id,
                exc,
            )

        return Response(
            {
                "id": saved.id,
                "detail": "Thanks for reaching out — we've received your message.",
            }
        )
