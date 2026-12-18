from decimal import Decimal
from django.urls import reverse
from rest_framework.test import APITestCase

from main import models


class WearspaceAPITests(APITestCase):
    def setUp(self):
        self.user = models.User.objects.create_user(
            email="client@wearspace.studio",
            password="StrongPassword123!",
            first_name="Aiko",
            last_name="Ren",
        )
        self.product_3d = models.Product.objects.create(
            name="Monolith Boxy Tee",
            slug="monolith-boxy-tee",
            description="Heavyweight organic jersey tee.",
            price=Decimal("95.00"),
            gender="men",
            category="t-shirt",
            collection="Atelier Core",
            catalog_scope="fashion",
            is_featured=True,
            is_new_arrival=True,
            studio_asset_id="men_tshirt",
        )
        self.var_m = models.ProductVariant.objects.create(
            product=self.product_3d,
            size="M",
            color_name="Obsidian",
            color_hex="#18191D",
            sku="WS-M-TEE-OBS-M",
            stock_quantity=3,
        )
        self.var_oos = models.ProductVariant.objects.create(
            product=self.product_3d,
            size="XL",
            color_name="Obsidian",
            color_hex="#18191D",
            sku="WS-M-TEE-OBS-XL",
            stock_quantity=0,
        )
        self.product_traditional = models.Product.objects.create(
            name="Cashmere Scarf",
            slug="cashmere-scarf",
            description="Brushed Scottish cashmere scarf.",
            price=Decimal("180.00"),
            compare_at_price=Decimal("220.00"),
            gender="unisex",
            category="accessories",
            collection="Monolith FW26",
            catalog_scope="fashion",
            studio_asset_id="",
        )
        self.var_scarf = models.ProductVariant.objects.create(
            product=self.product_traditional,
            size="ONE",
            color_name="Champagne",
            color_hex="#E0C9A6",
            sku="WS-U-SCARF-CHM",
            stock_quantity=5,
        )
        self.legacy_book = models.Product.objects.create(
            name="Legacy Book",
            slug="legacy-book",
            price=Decimal("25.00"),
            category="general",
            catalog_scope="legacy",
        )

    def test_products_endpoint_scopes_to_fashion_and_filters(self):
        res = self.client.get(reverse("api_product_list"))
        self.assertEqual(res.status_code, 200)
        slugs = [p["slug"] for p in res.data["results"]]
        self.assertIn("monolith-boxy-tee", slugs)
        self.assertIn("cashmere-scarf", slugs)
        self.assertNotIn("legacy-book", slugs)

        res_3d = self.client.get(reverse("api_product_list"), {"has_3d": "true"})
        self.assertEqual(len(res_3d.data["results"]), 1)
        self.assertEqual(res_3d.data["results"][0]["slug"], "monolith-boxy-tee")

    def test_studio_catalog_returns_only_3d_products(self):
        res = self.client.get(reverse("api_studio_catalog"))
        self.assertEqual(res.status_code, 200)
        self.assertIn("men_tshirt", res.data["by_asset_id"])
        self.assertEqual(len(res.data["items"]), 1)

    def test_guest_cart_stock_validation_and_login_merge(self):
        # Missing variant fails
        res_bad = self.client.post(
            reverse("api_cart_items"),
            {"product_id": self.product_3d.id, "quantity": 1},
            format="json",
        )
        self.assertEqual(res_bad.status_code, 400)

        # Out of stock variant fails
        res_oos = self.client.post(
            reverse("api_cart_items"),
            {"product_id": self.product_3d.id, "variant_id": self.var_oos.id, "quantity": 1},
            format="json",
        )
        self.assertEqual(res_oos.status_code, 400)

        # Valid add as guest
        res_ok = self.client.post(
            reverse("api_cart_items"),
            {"product_id": self.product_3d.id, "variant_id": self.var_m.id, "quantity": 2},
            format="json",
        )
        self.assertEqual(res_ok.status_code, 201)
        self.assertEqual(res_ok.data["item_count"], 2)
        self.assertEqual(res_ok.data["subtotal"], "190.00")

        # Exceeding stock fails
        res_over = self.client.post(
            reverse("api_cart_items"),
            {"product_id": self.product_3d.id, "variant_id": self.var_m.id, "quantity": 2},
            format="json",
        )
        self.assertEqual(res_over.status_code, 400)

        # Login merges guest cart
        login_res = self.client.post(
            reverse("api_auth_login"),
            {"email": "client@wearspace.studio", "password": "StrongPassword123!"},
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
                    {"product_id": self.product_3d.id, "variant_id": self.var_m.id, "quantity": 1},
                    {"product_id": self.product_traditional.id, "variant_id": self.var_scarf.id, "quantity": 1},
                ]
            },
            format="json",
        )
        self.assertEqual(bulk_res.status_code, 201)
        # 95 + 180 = 275 >= 250 free standard shipping
        self.assertEqual(bulk_res.data["subtotal"], "275.00")
        self.assertEqual(bulk_res.data["estimated_shipping"], "0.00")
        self.assertEqual(bulk_res.data["total"], "275.00")

        checkout_res = self.client.post(
            reverse("api_checkout"),
            {
                "shipping_address": {
                    "name": "Aiko Ren",
                    "address1": "10 Atelier Way",
                    "address2": "",
                    "zip_code": "12000",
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
        self.assertEqual(order["subtotal"], "275.00")
        self.assertEqual(order["shipping_cost"], "28.00")
        self.assertEqual(order["total"], "303.00")
        self.assertEqual(order["status"], models.Order.PAID)

        self.var_m.refresh_from_db()
        self.var_scarf.refresh_from_db()
        self.assertEqual(self.var_m.stock_quantity, 2)
        self.assertEqual(self.var_scarf.stock_quantity, 4)

        # Orders list returns created order
        orders_res = self.client.get(reverse("api_orders"))
        self.assertEqual(orders_res.status_code, 200)
        self.assertEqual(len(orders_res.data), 1)

    def test_wishlist_toggle(self):
        self.client.force_authenticate(user=self.user)
        res1 = self.client.post(
            reverse("api_wishlist_toggle"),
            {"product_id": self.product_3d.id},
            format="json",
        )
        self.assertEqual(res1.status_code, 200)
        self.assertTrue(res1.data["wishlisted"])

        res2 = self.client.post(
            reverse("api_wishlist_toggle"),
            {"product_id": self.product_3d.id},
            format="json",
        )
        self.assertEqual(res2.status_code, 200)
        self.assertFalse(res2.data["wishlisted"])
