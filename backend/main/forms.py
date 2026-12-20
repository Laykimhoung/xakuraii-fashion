import logging
import re

from django import forms
from django.conf import settings
from django.core.mail import send_mail

logger = logging.getLogger(__name__)


class ContactForm(forms.Form):
    name = forms.CharField(label="Name", max_length=100)
    email = forms.EmailField(label="Email", max_length=120, required=False)
    topic = forms.CharField(label="Topic", max_length=60, required=False)
    message = forms.CharField(max_length=1000, widget=forms.Textarea)

    def parsed_topic_and_message(self):
        topic = (self.cleaned_data.get("topic") or "").strip()
        message = (self.cleaned_data.get("message") or "").strip()
        if not topic:
            match = re.match(r"^\[([^\]]{1,60})\]\s*(.*)$", message, re.DOTALL)
            if match:
                topic = match.group(1).strip()
                message = match.group(2).strip() or message
        return topic, message

    def send_mail(self):
        name = self.cleaned_data["name"]
        email = (self.cleaned_data.get("email") or "").strip()
        topic, message = self.parsed_topic_and_message()
        logger.info("Sending concierge message from %s", name)
        header = f"From: {name}"
        if email:
            header += f" <{email}>"
        if topic:
            header += f"\nTopic: {topic}"
        body = f"{header}\n\n{message}"
        send_mail(
            "Xakuraii Fashion Contact Message",
            body,
            settings.DEFAULT_FROM_EMAIL,
            [settings.CONTACT_EMAIL],
            fail_silently=False,
        )
