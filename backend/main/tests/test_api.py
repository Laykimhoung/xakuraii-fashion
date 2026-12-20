from decimal import Decimal

from django.urls import reverse
from rest_framework.test import APITestCase

from main import models


class XakuFashionAPITests(APITestCase):
    def setUp(self):
        self.user = models.User.objects.create_user(
            email="client@xakufashion.com",
            password="StrongPassword123!",
            first_name="Sokha",
            last_name="Chan",
        )
        self.product_studio = models.Product.objects.create(
            name="Monolith Heavyweight Tee",
            slug="monolith-heavy-tee",
            description="Heavyweight organic jersey tee.",
            price=Decimal("16.00"),
            gender="men",
            category="t-shirt",
            collection="Atelier Core",
            is_featured=True,
            is_new_arrival=True,
            studio_asset_id="men_tshirt",
        )
        self.var_m = models.ProductVariant.objects.create(
            product=self.product_studio,
            size="M",
            color_name="Obsidian",
            color_hex="#18191D",
            sku="XF-M-TEE-OBS-M",
            stock_quantity=3,
        )
        self.var_oos = models.ProductVariant.objects.create(
            product=self.product_studio,
            size="XL",
            color_name="Obsidian",
            color_hex="#18191D",
            sku="XF-M-TEE-OBS-XL",
            stock_quantity=0,
        )
        self.product_accessory = models.Product.objects.create(
            name="Canvas Atelier Tote",
            slug="canvas-atelier-tote",
            description="Structured organic canvas tote.",
            price=Decimal("40.00"),
            compare_at_price=Decimal("48.00"),
            gender="unisex",
            category="accessories",
            collection="Monolith FW26",
            studio_asset_id="",
        )
        self.var_tote = models.ProductVariant.objects.create(
            product=self.product_accessory,
            size="ONE",
            color_name="Champagne",
            color_hex="#E0C9A6",
            sku="XF-U-TOTE-CHM",
            stock_quantity=5,
        )

    def test_health_endpoint(self):
        res = self.client.get(reverse("health"))
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["status"] if hasattr(res, "data") else res.json()["status"], "ok")

    def test_products_endpoint_filters_and_studio_flag(self):
        res = self.client.get(reverse("api_product_list"))
        self.assertEqual(res.status_code, 200)
        slugs = [p["slug"] for p in res.data["results"]]
        self.assertIn("monolith-heavy-tee", slugs)
        self.assertIn("canvas-atelier-tote", slugs)

        res_studio = self.client.get(reverse("api_product_list"), {"has_3d": "true"})
        self.assertEqual(len(res_studio.data["results"]), 1)
        self.assertEqual(res_studio.data["results"][0]["slug"], "monolith-heavy-tee")

    def test_color_and_size_require_the_same_in_stock_variant(self):
        models.ProductVariant.objects.create(
            product=self.product_studio, size="XL", color_name="Forest",
            color_hex="#214538", sku="XF-M-TEE-FOR-XL", stock_quantity=2,
        )
        url = reverse("api_product_list")
        self.assertEqual(self.client.get(url, {"color": "Obsidian", "size": "XL"}).data["count"], 0)
        self.assertEqual(self.client.get(url, {"color": "Forest", "size": "XL"}).data["count"], 1)

    def test_studio_catalog_returns_only_studio_products(self):
        res = self.client.get(reverse("api_studio_catalog"))
        self.assertEqual(res.status_code, 200)
        self.assertIn("men_tshirt", res.data["by_asset_id"])
        self.assertEqual(len(res.data["items"]), 1)

    def test_guest_cart_stock_validation_and_login_merge(self):
        # Missing variant fails
        res_bad = self.client.post(
            reverse("api_cart_items"),
            {"product_id": self.product_studio.id, "quantity": 1},
            format="json",
        )
        self.assertEqual(res_bad.status_code, 400)

        # Out of stock variant fails
        res_oos = self.client.post(
            reverse("api_cart_items"),
            {"product_id": self.product_studio.id, "variant_id": self.var_oos.id, "quantity": 1},
            format="json",
        )
        self.assertEqual(res_oos.status_code, 400)

        # Valid add as guest (2 * $16 = $32 < $50 free shipping -> $2.50 standard shipping)
        res_ok = self.client.post(
            reverse("api_cart_items"),
            {"product_id": self.product_studio.id, "variant_id": self.var_m.id, "quantity": 2},
            format="json",
        )
        self.assertEqual(res_ok.status_code, 201)
        self.assertEqual(res_ok.data["item_count"], 2)
        self.assertEqual(res_ok.data["subtotal"], "32.00")
        self.assertEqual(res_ok.data["estimated_shipping"], "2.50")

        # Exceeding stock fails
        res_over = self.client.post(
            reverse("api_cart_items"),
            {"product_id": self.product_studio.id, "variant_id": self.var_m.id, "quantity": 2},
            format="json",
        )
        self.assertEqual(res_over.status_code, 400)

        # Login merges guest cart
        login_res = self.client.post(
            reverse("api_auth_login"),
            {"email": "client@xakufashion.com", "password": "StrongPassword123!"},
            format="json",
        )
        self.assertEqual(login_res.status_code, 200)
        self.assertEqual(login_res.data["cart"]["item_count"], 2)

    def test_bulk_add_and_authoritative_checkout_decrement_stock(self):
        self.client.force_authenticate(user=self.user)
        bulk_res = self.client.post(
            reverse("api_cart_items_bulk"),
            {
                "items": [
                    {"product_id": self.product_studio.id, "variant_id": self.var_m.id, "quantity": 1},
                    {"product_id": self.product_accessory.id, "variant_id": self.var_tote.id, "quantity": 1},
                ]
            },
            format="json",
        )
        self.assertEqual(bulk_res.status_code, 201)
        # 16 + 40 = 56 >= 50 free standard shipping
        self.assertEqual(bulk_res.data["subtotal"], "56.00")
        self.assertEqual(bulk_res.data["estimated_shipping"], "0.00")
        self.assertEqual(bulk_res.data["total"], "56.00")

        checkout_res = self.client.post(
            reverse("api_checkout"),
            {
                "shipping_address": {
                    "name": "Sokha Chan",
                    "phone": "012 345 678",
                    "address1": "Street 240, BKK1",
                    "address2": "",
                    "zip_code": "12302",
                    "city": "Phnom Penh",
                    "country": "cam",
                },
                "billing_same_as_shipping": True,
                "delivery_method": "express",
                "payment_method": "simulated_card",
            },
            format="json",
        )
        self.assertEqual(checkout_res.status_code, 201)
        order = checkout_res.data["order"]
        self.assertEqual(order["subtotal"], "56.00")
        self.assertEqual(order["shipping_cost"], "5.00")
        self.assertEqual(order["shipping_phone"], "012 345 678")
        self.assertEqual(order["total"], "61.00")
        self.assertEqual(order["status"], models.Order.PAID)

        self.var_m.refresh_from_db()
        self.var_tote.refresh_from_db()
        self.assertEqual(self.var_m.stock_quantity, 2)
        self.assertEqual(self.var_tote.stock_quantity, 4)

        orders_res = self.client.get(reverse("api_orders"))
        self.assertEqual(orders_res.status_code, 200)
        self.assertEqual(len(orders_res.data), 1)

    def test_wishlist_toggle(self):
        self.client.force_authenticate(user=self.user)
        res1 = self.client.post(
            reverse("api_wishlist_toggle"),
            {"product_id": self.product_studio.id},
            format="json",
        )
        self.assertEqual(res1.status_code, 200)
        self.assertTrue(res1.data["wishlisted"])

        res2 = self.client.post(
            reverse("api_wishlist_toggle"),
            {"product_id": self.product_studio.id},
            format="json",
        )
        self.assertEqual(res2.status_code, 200)
        self.assertFalse(res2.data["wishlisted"])

    def test_contact_api_sends_concierge_email(self):
        res = self.client.post(
            reverse("api_contact"),
            {"name": "Sokha Chan", "message": "Checking sizing for Monolith Tee."},
            format="json",
        )
        self.assertEqual(res.status_code, 200)
