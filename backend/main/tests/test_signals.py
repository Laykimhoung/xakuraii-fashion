import tempfile
from decimal import Decimal
from io import BytesIO

from django.core.files.base import ContentFile
from django.test import TestCase, override_settings
from PIL import Image

from main import models


class TestThumbnailSignal(TestCase):
    @override_settings(MEDIA_ROOT=tempfile.gettempdir())
    def test_thumbnails_are_generated_on_save(self):
        product = models.Product.objects.create(
            name="Sample Studio Tee",
            slug="sample-studio-tee",
            price=Decimal("14.00"),
            category="t-shirt",
        )
        raw = BytesIO()
        Image.new("RGB", (600, 800), (236, 234, 228)).save(raw, format="JPEG")
        image = models.ProductImage(
            product=product,
            image=ContentFile(raw.getvalue(), name="sample-studio-tee.jpg"),
        )
        with self.assertLogs("main", level="INFO") as cm:
            image.save()
            self.assertGreaterEqual(len(cm.output), 1)

        image.refresh_from_db()
        thumb_bytes = image.thumbnail.read()
        thumb_image = Image.open(BytesIO(thumb_bytes))

        self.assertLessEqual(thumb_image.width, 300)
        self.assertLessEqual(thumb_image.height, 300)
        self.assertEqual(thumb_image.format, "JPEG")

        image.thumbnail.delete(save=False)
        image.image.delete(save=False)
