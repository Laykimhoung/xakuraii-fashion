from io import StringIO
from tempfile import TemporaryDirectory
from unittest.mock import patch

from django.core.management import call_command
from django.test import TestCase

from main import models
from main.api.serializers import variant_thumbnail


class StudioImportTests(TestCase):
    def test_second_import_preserves_prices_stock_and_existing_products(self):
        other = models.Product.objects.create(name="Store exclusive", slug="exclusive", price=50)
        photos = [
            {
                "name": name, "hex": color,
                "rail": f"/studio/dresses/rail-women_scarlet-{name.lower()}.webp",
                "worn": f"/studio/dresses/women_scarlet-{name.lower()}.webp",
            }
            for name, color in (("Red", "#d2162d"), ("Cobalt", "#21479d"))
        ]
        items = [{
            "id": "women_scarlet", "label": "Scarlet Red Tea Dress", "gender": "women",
            "category": "dress", "slot": "fullbody", "photos": photos,
        }]
        with TemporaryDirectory() as media, self.settings(MEDIA_ROOT=media), patch(
            "main.management.commands.seed_studio_catalog.load_studio_manifest", return_value=items
        ):
            call_command("seed_studio_catalog", stdout=StringIO())
            dress = models.Product.objects.get(studio_asset_id="women_scarlet")
            dress.price = 60
            dress.save()
            size = dress.variants.get(color_name="Cobalt", size="M")
            size.stock_quantity = 0
            size.save()

            call_command("seed_studio_catalog", stdout=StringIO())
            dress.refresh_from_db()
            size.refresh_from_db()
            self.assertEqual(dress.price, 60)
            self.assertEqual(size.stock_quantity, 0)
            self.assertEqual(dress.variants.count(), 10)
            self.assertEqual(dress.productimage_set.count(), 2)
            self.assertIn("women_scarlet-cobalt", variant_thumbnail(None, dress, "Cobalt"))
            self.assertTrue(models.Product.objects.filter(pk=other.pk).exists())
