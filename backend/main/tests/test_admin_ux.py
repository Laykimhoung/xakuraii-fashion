from decimal import Decimal

from django.test import TestCase
from django.urls import reverse

from main import models


class StoreAdminAndContactTests(TestCase):
    def setUp(self):
        self.admin = models.User.objects.create_superuser(
            email="owner@test.local", password="testpassword123"
        )

    def test_contact_api_saves_message_and_parses_topic(self):
        resp = self.client.post(
            "/api/contact/",
            data={
                "name": "Sokha Chan",
                "email": "sokha@example.com",
                "message": "[Delivery] Do you deliver to Siem Reap?",
            },
            content_type="application/json",
        )
        self.assertEqual(resp.status_code, 200)
        msg = models.ContactMessage.objects.get()
        self.assertEqual(msg.name, "Sokha Chan")
        self.assertEqual(msg.email, "sokha@example.com")
        self.assertEqual(msg.topic, "Delivery")
        self.assertEqual(msg.message, "Do you deliver to Siem Reap?")
        self.assertEqual(msg.status, models.ContactMessage.STATUS_NEW)

    def test_shop_only_product_excluded_from_studio_catalog(self):
        product = models.Product.objects.create(
            name="Weekend Linen Shirt",
            slug="weekend-linen-shirt",
            price=Decimal("24.00"),
            gender="men",
            category="shirt",
            active=True,
            studio_asset_id="",
        )
        variant = models.ProductVariant.objects.create(
            product=product,
            size="M",
            color_name="Ivory",
            color_hex="#F4F3EF",
            sku="WLS-IVR-M",
            stock_quantity=0,
        )
        product.refresh_from_db()
        self.assertFalse(product.in_stock)

        variant.stock_quantity = 8
        variant.save()
        product.refresh_from_db()
        self.assertTrue(product.in_stock)

        shop_resp = self.client.get("/api/products/")
        self.assertEqual(shop_resp.status_code, 200)
        shop_slugs = [p["slug"] for p in shop_resp.json()["results"]]
        self.assertIn("weekend-linen-shirt", shop_slugs)

        studio_resp = self.client.get("/api/studio/catalog/")
        self.assertEqual(studio_resp.status_code, 200)
        studio_slugs = [p["slug"] for p in studio_resp.json()["items"]]
        self.assertNotIn("weekend-linen-shirt", studio_slugs)

    def test_admin_pages_render_for_staff(self):
        self.client.force_login(self.admin)
        models.ContactMessage.objects.create(
            name="Dara",
            email="dara@example.com",
            topic="Sizing & Fit",
            message="Does size L fit oversized?",
        )
        urls = [
            reverse("admin:index"),
            reverse("admin:main_product_changelist"),
            reverse("admin:main_product_add"),
            reverse("admin:main_productvariant_changelist"),
            reverse("admin:main_contactmessage_changelist"),
            reverse("admin:main_order_changelist"),
        ]
        for url in urls:
            resp = self.client.get(url)
            self.assertEqual(resp.status_code, 200, f"Failed rendering {url}")

    def test_promotion_discounts_and_one_click_close(self):
        men_item = models.Product.objects.create(
            name="Men Classic Tee",
            slug="men-classic-tee",
            price=Decimal("20.00"),
            gender="men",
            category="t-shirt",
            active=True,
        )
        men_variant = models.ProductVariant.objects.create(
            product=men_item,
            size="M",
            color_name="Obsidian",
            color_hex="#18191D",
            sku="MCT-OBS-M",
            stock_quantity=10,
        )
        women_item = models.Product.objects.create(
            name="Women Silk Blouse",
            slug="women-silk-blouse",
            price=Decimal("30.00"),
            gender="women",
            category="blouse",
            active=True,
        )
        promo = models.Promotion.objects.create(
            name="Men Weekend Sale",
            discount_percent=25,
            scope=models.Promotion.SCOPE_MEN,
            is_active=True,
        )

        # Active promotion discounts men's item and variant, leaves women's untouched
        resp = self.client.get("/api/products/")
        items = {p["slug"]: p for p in resp.json()["results"]}
        self.assertEqual(items["men-classic-tee"]["price"], "15.00")
        self.assertEqual(items["men-classic-tee"]["compare_at_price"], "20.00")
        self.assertEqual(items["men-classic-tee"]["discount_percent"], 25)
        self.assertEqual(items["men-classic-tee"]["promotion_name"], "Men Weekend Sale")
        self.assertEqual(men_variant.effective_price, Decimal("15.00"))
        self.assertEqual(items["women-silk-blouse"]["price"], "30.00")
        self.assertEqual(items["women-silk-blouse"]["discount_percent"], 0)

        # One-click Close via admin toggle URL reverts prices immediately
        self.client.force_login(self.admin)
        self.assertEqual(self.client.get(reverse("admin:main_promotion_changelist")).status_code, 200)
        self.assertEqual(self.client.get(reverse("admin:main_promotion_add")).status_code, 200)
        toggle_url = reverse("admin:main_promotion_toggle", args=[promo.pk])
        close_resp = self.client.get(toggle_url)
        self.assertEqual(close_resp.status_code, 302)

        promo.refresh_from_db()
        self.assertFalse(promo.is_active)
        after = {p["slug"]: p for p in self.client.get("/api/products/").json()["results"]}
        self.assertEqual(after["men-classic-tee"]["price"], "20.00")
        self.assertEqual(after["men-classic-tee"]["discount_percent"], 0)
        self.assertEqual(men_variant.effective_price, Decimal("20.00"))
