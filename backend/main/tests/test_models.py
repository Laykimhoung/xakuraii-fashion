from decimal import Decimal

from django.test import TestCase

from main import models


class TestModels(TestCase):
    def test_active_manager_filters_inactive_products(self):
        models.Product.objects.create(
            name="Red Sun Crane Tee",
            slug="red-sun-crane-tee",
            price=Decimal("14.00"),
            category="t-shirt",
        )
        models.Product.objects.create(
            name="Regent Pinstripe Suit",
            slug="regent-pinstripe-suit",
            price=Decimal("79.00"),
            category="suit",
        )
        models.Product.objects.create(
            name="Archived Jacket",
            slug="archived-jacket",
            price=Decimal("42.00"),
            category="jacket",
            active=False,
        )
        self.assertEqual(models.Product.objects.active().count(), 2)

    def test_variant_effective_price_uses_override_when_set(self):
        product = models.Product.objects.create(
            name="Club 27 Jersey",
            slug="club-27-jersey",
            price=Decimal("16.00"),
            category="t-shirt",
        )
        var_default = models.ProductVariant.objects.create(
            product=product,
            size="M",
            color_name="Forest",
            sku="XF-TEST-M",
        )
        var_override = models.ProductVariant.objects.create(
            product=product,
            size="XL",
            color_name="Forest",
            sku="XF-TEST-XL",
            price_override=Decimal("19.00"),
        )
        self.assertEqual(var_default.effective_price, Decimal("16.00"))
        self.assertEqual(var_override.effective_price, Decimal("19.00"))
