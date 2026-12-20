from django.conf import settings
from django.core import mail
from django.test import TestCase

from main import forms


class TestContactForm(TestCase):
    def test_valid_contact_form_sends_email(self):
        form = forms.ContactForm(
            {
                "name": "Sokha Chan",
                "message": "Hello XakuFashion concierge.",
            }
        )
        self.assertTrue(form.is_valid())

        with self.assertLogs("main.forms", level="INFO") as cm:
            form.send_mail()

        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].subject, "Xakuraii Fashion Contact Message")
        self.assertEqual(mail.outbox[0].from_email, settings.DEFAULT_FROM_EMAIL)
        self.assertEqual(mail.outbox[0].to, [settings.CONTACT_EMAIL])
        self.assertGreaterEqual(len(cm.output), 1)

    def test_invalid_contact_form_missing_name(self):
        form = forms.ContactForm({"message": "Hi there"})
        self.assertFalse(form.is_valid())
