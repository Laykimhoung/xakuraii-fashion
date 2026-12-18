from decimal import Decimal
from unittest.mock import patch

from django.contrib import auth
from django.test import TestCase
from django.urls import reverse

from main import forms, models


class TestPage(TestCase):

    def test_home_page_works(self):
        response = self.client.get(reverse("home"))
        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, "home.html")
        self.assertContains(response, "BookTime")

    def test_about_us_page_works(self):
        response = self.client.get(reverse("about_us"))
        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, "about_us.html")
        self.assertContains(response, "BookTime")

    def test_products_page_returns_active(self):
        models.Product.objects.create(
            name="The cathedral and the bazaar",
            slug="cathedral-bazaar",
            price=Decimal("10.00"),
        )
        response = self.client.get(
            reverse("products", kwargs={"tag": "all"})
        )
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "BookTime")
        product_list = models.Product.objects.active().order_by("name")
        self.assertEqual(
            list(response.context["object_list"]),
            list(product_list),
        )

    def test_products_page_filters_by_tags_and_active(self):
        cb = models.Product.objects.create(
            name="The cathedral and the bazaar",
            slug="cathedral-bazaar",
            price=Decimal("10.00"),
        )
        cb.tags.create(name="Open source", slug="opensource")
        models.Product.objects.create(
            name="Microsoft Windows guide",
            slug="microsoft-windows-guide",
            price=Decimal("12.00"),
        )
        response = self.client.get(
            reverse("products", kwargs={"tag": "opensource"})
        )
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "BookTime")
        product_list = (
            models.Product.objects.active()
            .filter(tags__slug="opensource")
            .order_by("name")
        )
        self.assertEqual(
            list(response.context["object_list"]),
            list(product_list),
        )

    def test_user_signup_page_loads_correctly(self):
        response = self.client.get(reverse("signup"))
        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, "signup.html")
        self.assertContains(response, "BookTime")
        self.assertIsInstance(
            response.context["form"], forms.UserCreationForm
        )

    def test_user_signup_page_submission_works(self):
        post_data = {
            "email": "user@domain.com",
            "password1": "abcabcabc",
            "password2": "abcabcabc",
        }
        with patch.object(
            forms.UserCreationForm, "send_mail"
        ) as mock_send:
            response = self.client.post(
                reverse("signup"), post_data
            )
            self.assertEqual(response.status_code, 302)
            self.assertTrue(
                models.User.objects.filter(
                    email="user@domain.com"
                ).exists()
            )
            self.assertTrue(
                auth.get_user(self.client).is_authenticated
            )
            mock_send.assert_called_once()

    def test_address_list_page_returns_only_owned(self):
        user1 = models.User.objects.create_user(
        "user1", "pw432joij"
        )
        user2 = models.User.objects.create_user(
        "user2", "pw432joij"
        )
        models.Address.objects.create(
        user=user1,
        name="john kimball",
        address1="flat 2",
        address2="12 Stralz avenue",
        city="London",
        country="uk",
        )
        models.Address.objects.create(
        user=user2,
        name="marc kimball",
        address1="123 Deacon road",
        city="London",
        country="uk",
        )
        self.client.force_login(user2)
        response = self.client.get(reverse("address_list"))
        self.assertEqual(response.status_code, 200)
        address_list = models.Address.objects.filter(user=user2)
        self.assertEqual(
        list(response.context["object_list"]),
        list(address_list),
        )

    def test_address_create_stores_user(self):
        user1 = models.User.objects.create_user(
        "user1", "pw432joij"
        )
        post_data = {
        "name": "john kercher",
        "address1": "1 av st",
        "address2": "",
        "zip_code": "MA12GS",
        "city": "Manchester",
        "country": "uk",
        }       
        self.client.force_login(user1)
        self.client.post(
        reverse("address_create"), post_data
        )
        self.assertTrue(
            models.Address.objects.filter(user=user1).exists()
        )

    def test_add_to_basket_creates_basket_and_adds_product(self):
        product = models.Product.objects.create(
            name="Django for Beginners",
            slug="django-for-beginners",
            price=Decimal("25.00"),
        )
        response = self.client.get(
            reverse("add_to_basket"), {"product_id": product.id}
        )
        self.assertEqual(response.status_code, 302)
        self.assertIn("basket_id", self.client.session)
        basket_id = self.client.session["basket_id"]
        basket = models.Basket.objects.get(id=basket_id)
        self.assertEqual(basket.count(), 1)

        # Adding the same product again should increment quantity and redirect successfully
        response2 = self.client.get(
            reverse("add_to_basket"), {"product_id": product.id}
        )
        self.assertEqual(response2.status_code, 302)
        basket.refresh_from_db()
        self.assertEqual(basket.count(), 2)