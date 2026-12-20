import logging

from django import forms
from django.conf import settings
from django.core.mail import send_mail

logger = logging.getLogger(__name__)


class ContactForm(forms.Form):
    name = forms.CharField(label="Name", max_length=100)
    message = forms.CharField(max_length=600, widget=forms.Textarea)

    def send_mail(self):
        logger.info("Sending concierge message from %s", self.cleaned_data["name"])
        body = f"From: {self.cleaned_data['name']}\n\n{self.cleaned_data['message']}"
        send_mail(
            "XakuFashion Concierge Inquiry",
            body,
            settings.DEFAULT_FROM_EMAIL,
            [settings.CONTACT_EMAIL],
            fail_silently=False,
        )
