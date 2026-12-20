from decimal import Decimal
import logging
from django.core.validators import MinValueValidator
from django.contrib.auth.models import (AbstractUser, BaseUserManager)
from django.db import models, transaction
from . import exceptions

logger = logging.getLogger(__name__)

class ActiveManager(models.Manager):
    def active(self):
        return self.filter(active=True)

class ProductTagManager(models.Manager):
    def get_by_natural_key(self, slug):
        return self.get(slug=slug)

class ProductTag(models.Model):
    name = models.CharField(max_length=40)
    slug = models.SlugField(max_length=48)
    description = models.TextField(blank=True)
    active = models.BooleanField(default=True)

    objects = ProductTagManager()

    def __str__(self):
        return self.name

    def natural_key(self):
        return (self.slug,)
    
class Product(models.Model):
    GENDER_CHOICES = (
        ("men", "Men"),
        ("women", "Women"),
        ("unisex", "Unisex"),
    )
    CATEGORY_CHOICES = (
        ("t-shirt", "T-Shirts"),
        ("shirt", "Shirts & Blouses"),
        ("blouse", "Blouses"),
        ("hoodie", "Hoodies & Knitwear"),
        ("jacket", "Outerwear & Jackets"),
        ("jeans", "Denim & Jeans"),
        ("trousers", "Trousers"),
        ("shorts", "Shorts"),
        ("skirt", "Skirts"),
        ("suit", "Suits"),
        ("set", "Matching Sets"),
        ("sneakers", "Footwear"),
        ("dress", "Dresses"),
        ("accessories", "Accessories"),
        ("general", "General"),
    )
    CATALOG_SCOPE_CHOICES = (
        ("fashion", "Fashion"),
        ("legacy", "Legacy"),
    )

    name = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=8, decimal_places=2)
    compare_at_price = models.DecimalField(
        max_digits=8, decimal_places=2, null=True, blank=True
    )
    slug = models.SlugField(max_length=48)
    active = models.BooleanField(default=True)
    in_stock = models.BooleanField(default=True)
    date_updated = models.DateTimeField(auto_now=True)
    tags = models.ManyToManyField(ProductTag, blank=True)
    gender = models.CharField(
        max_length=12, choices=GENDER_CHOICES, default="unisex", blank=True
    )
    category = models.CharField(
        max_length=32, choices=CATEGORY_CHOICES, default="general", blank=True
    )
    collection = models.CharField(max_length=64, blank=True, default="")
    catalog_scope = models.CharField(
        max_length=16, choices=CATALOG_SCOPE_CHOICES, default="fashion", db_index=True
    )
    is_featured = models.BooleanField(default=False)
    is_new_arrival = models.BooleanField(default=False)
    material_info = models.CharField(max_length=160, blank=True, default="")
    care_info = models.CharField(max_length=200, blank=True, default="")
    studio_asset_id = models.CharField(
        max_length=64, blank=True, default="", db_index=True
    )

    objects = ActiveManager()

    def __str__(self):
        return self.name


class ProductVariant(models.Model):
    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, related_name="variants"
    )
    size = models.CharField(max_length=16)
    color_name = models.CharField(max_length=40)
    color_hex = models.CharField(max_length=7, default="#18191D")
    sku = models.CharField(max_length=64, unique=True)
    stock_quantity = models.PositiveIntegerField(default=10)
    price_override = models.DecimalField(
        max_digits=8, decimal_places=2, null=True, blank=True
    )

    class Meta:
        unique_together = ("product", "size", "color_name")
        ordering = ["color_name", "id"]

    @property
    def effective_price(self):
        if self.price_override is not None:
            return self.price_override
        return self.product.price

    def __str__(self):
        return f"{self.product.name} ({self.color_name} / {self.size})"


class ProductImage(models.Model):
    VIEW_TYPE_CHOICES = (
        ("front", "Front"),
        ("back", "Back"),
        ("detail", "Detail"),
        ("editorial", "Editorial"),
    )

    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    image = models.ImageField(upload_to="product-images")
    thumbnail = models.ImageField(upload_to="product-thumbnails", null=True)
    alt_text = models.CharField(max_length=140, blank=True, default="")
    view_type = models.CharField(
        max_length=20, choices=VIEW_TYPE_CHOICES, default="front"
    )
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]

class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(self, email, password, **extra_fields):
        if not email:
            raise ValueError("The given email must be set")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user
    
    def create_user(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", False)
        extra_fields.setdefault("is_superuser", False)
        return self._create_user(email, password, **extra_fields)

    def create_superuser(self, email, password, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        if not extra_fields["is_staff"]:
            raise ValueError("Superuser must have is_staff=True.")
        if not extra_fields["is_superuser"]:
            raise ValueError("Superuser must have is_superuser=True.")
        return self._create_user(email, password, **extra_fields)

class User(AbstractUser):
    username = None # remove username field
    email = models.EmailField('email address', unique=True) # unique identifier
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []
    objects = UserManager()

class Address(models.Model):
    SUPPORTED_COUNTRIES = (
        ("uk", "United Kingdom"),
        ("cam", "Cambodia"),
        ("us", "United States of America"),
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    name = models.CharField(max_length=60)
    address1 = models.CharField("Address line 1", max_length=60)
    address2 = models.CharField("Address line 2", max_length=60, blank=True)
    zip_code = models.CharField(
        "ZIP / Postal code", max_length=12
    )
    city = models.CharField(max_length=60)
    country = models.CharField(
        max_length=3, choices=SUPPORTED_COUNTRIES
    )
    def __str__(self):
        return ", ".join(
            [
                self.name,
                self.address1,
                self.address2,
                self.zip_code,
                self.city,
                self.country,
            ]
        )

class Basket(models.Model):
    OPEN = 10
    SUBMITTED = 20
    STATUSES = ((OPEN, "Open"), (SUBMITTED, "Submitted"))
    user = models.ForeignKey(
        User, on_delete=models.CASCADE, blank=True, null=True
    )
    status = models.IntegerField(choices=STATUSES, default=OPEN)

    def is_empty(self):
        return self.basketline_set.all().count() == 0
    
    def count(self):
        return sum(i.quantity for i in self.basketline_set.all())

    def create_order(
        self,
        billing_address,
        shipping_address,
        payment_method="cod",
        delivery_method="standard",
    ):
        if not self.user:
            raise exceptions.BasketException(
                "Cannot create order without user"
            )
        if self.is_empty():
            raise exceptions.BasketException(
                "Cannot create order from an empty basket"
            )

        logger.info(
            "Creating order for basket_id=%d"
            ", shipping_address_id=%d, billing_address_id=%d",
            self.id,
            shipping_address.id,
            billing_address.id,
        )

        with transaction.atomic():
            lines = list(
                self.basketline_set.select_related("product", "variant").all()
            )
            variant_ids = [line.variant_id for line in lines if line.variant_id]
            locked_variants = {}
            if variant_ids:
                locked_variants = {
                    v.id: v
                    for v in ProductVariant.objects.select_for_update().filter(
                        id__in=variant_ids
                    )
                }

            subtotal = Decimal("0.00")
            for line in lines:
                if not line.product.active or not line.product.in_stock:
                    raise exceptions.BasketException(
                        f"{line.product.name} is currently unavailable."
                    )
                if line.variant_id:
                    variant = locked_variants[line.variant_id]
                    if line.quantity > variant.stock_quantity:
                        raise exceptions.BasketException(
                            f"Insufficient stock for {line.product.name} ({variant.color_name} / {variant.size})."
                        )
                    unit_price = variant.effective_price
                else:
                    unit_price = line.product.price
                subtotal += unit_price * line.quantity

            if delivery_method == "express":
                shipping_cost = Decimal("5.00")
            elif subtotal >= Decimal("50.00"):
                shipping_cost = Decimal("0.00")
            else:
                shipping_cost = Decimal("2.50")

            total = subtotal + shipping_cost
            initial_status = (
                Order.PAID if payment_method == "simulated_card" else Order.NEW
            )

            order_data = {
                "user": self.user,
                "status": initial_status,
                "payment_method": payment_method,
                "delivery_method": delivery_method,
                "shipping_cost": shipping_cost,
                "subtotal": subtotal,
                "total": total,
                "billing_name": billing_address.name,
                "billing_address1": billing_address.address1,
                "billing_address2": billing_address.address2,
                "billing_zip_code": billing_address.zip_code,
                "billing_city": billing_address.city,
                "billing_country": billing_address.country,
                "shipping_name": shipping_address.name,
                "shipping_address1": shipping_address.address1,
                "shipping_address2": shipping_address.address2,
                "shipping_zip_code": shipping_address.zip_code,
                "shipping_city": shipping_address.city,
                "shipping_country": shipping_address.country,
            }
            order = Order.objects.create(**order_data)
            c = 0
            touched_product_ids = set()

            for line in lines:
                variant = (
                    locked_variants[line.variant_id] if line.variant_id else None
                )
                unit_price = (
                    variant.effective_price if variant else line.product.price
                )
                size_snapshot = variant.size if variant else ""
                color_snapshot = variant.color_name if variant else ""

                for _item in range(line.quantity):
                    OrderLine.objects.create(
                        order=order,
                        product=line.product,
                        variant=variant,
                        size_snapshot=size_snapshot,
                        color_snapshot=color_snapshot,
                        unit_price=unit_price,
                    )
                    c += 1

                if variant:
                    variant.stock_quantity = max(
                        0, variant.stock_quantity - line.quantity
                    )
                    variant.save(update_fields=["stock_quantity"])
                    touched_product_ids.add(line.product_id)

            for product_id in touched_product_ids:
                has_stock = ProductVariant.objects.filter(
                    product_id=product_id, stock_quantity__gt=0
                ).exists()
                Product.objects.filter(id=product_id).update(in_stock=has_stock)

            logger.info(
                "Created order with id=%d and lines_count=%d",
                order.id,
                c,
            )
            self.status = Basket.SUBMITTED
            self.save(update_fields=["status"])
            return order

class BasketLine(models.Model):
    basket = models.ForeignKey(Basket, on_delete=models.CASCADE)
    product = models.ForeignKey(
        Product, on_delete=models.CASCADE
    )
    variant = models.ForeignKey(
        ProductVariant, on_delete=models.SET_NULL, null=True, blank=True
    )
    quantity = models.PositiveIntegerField(
        default=1, validators=[MinValueValidator(1)]
    )

    @property
    def unit_price(self):
        if self.variant is not None:
            return self.variant.effective_price
        return self.product.price

class Order(models.Model):
    NEW = 10
    PAID = 20
    DONE = 30
    STATUSES = ((NEW, "New"), (PAID, "Paid"), (DONE, "Done"))
    PAYMENT_METHODS = (
        ("cod", "Cash on Delivery"),
        ("simulated_card", "Simulated Studio Pay"),
    )
    DELIVERY_METHODS = (
        ("standard", "Standard Courier"),
        ("express", "Express Atelier Delivery"),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    status = models.IntegerField(choices=STATUSES, default=NEW)
    payment_method = models.CharField(
        max_length=24, choices=PAYMENT_METHODS, default="cod"
    )
    delivery_method = models.CharField(
        max_length=24, choices=DELIVERY_METHODS, default="standard"
    )
    shipping_cost = models.DecimalField(
        max_digits=8, decimal_places=2, default=Decimal("0.00")
    )
    subtotal = models.DecimalField(
        max_digits=10, decimal_places=2, default=Decimal("0.00")
    )
    total = models.DecimalField(
        max_digits=10, decimal_places=2, default=Decimal("0.00")
    )

    billing_name = models.CharField(max_length=60)
    billing_address1 = models.CharField(max_length=60)
    billing_address2 = models.CharField(max_length=60, blank=True)
    billing_zip_code = models.CharField(max_length=12)
    billing_city = models.CharField(max_length=60)
    billing_country = models.CharField(max_length=3)

    shipping_name = models.CharField(max_length=60)
    shipping_address1 = models.CharField(max_length=60)
    shipping_address2 = models.CharField(max_length=60, blank=True)
    shipping_zip_code = models.CharField(max_length=12)
    shipping_city = models.CharField(max_length=60)
    shipping_country = models.CharField(max_length=3)

    date_updated = models.DateTimeField(auto_now=True)
    date_added = models.DateTimeField(auto_now_add=True)

class OrderLine(models.Model):
    NEW = 10
    PROCESSING = 20
    SENT = 30
    CANCELLED = 40
    STATUSES = (
        (NEW, "New"), (PROCESSING, "Processing"),
        (SENT, "Sent"), (CANCELLED, "Cancelled"),
    )
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="lines")
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    variant = models.ForeignKey(
        ProductVariant, on_delete=models.SET_NULL, null=True, blank=True
    )
    size_snapshot = models.CharField(max_length=16, blank=True, default="")
    color_snapshot = models.CharField(max_length=40, blank=True, default="")
    unit_price = models.DecimalField(
        max_digits=8, decimal_places=2, null=True, blank=True
    )
    status = models.IntegerField(choices=STATUSES, default=NEW)


class WishlistItem(models.Model):
    user = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="wishlist_items"
    )
    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, related_name="wishlisted_by"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "product")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user.email} -> {self.product.name}"
