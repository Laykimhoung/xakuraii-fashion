from decimal import Decimal

from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from main import models
from main.services.pricing import apply_discount, get_best_promotion


def build_media_url(request, field_file):
    if not field_file:
        return ""
    try:
        url = field_file.url
    except ValueError:
        return ""
    if request is not None:
        return request.build_absolute_uri(url)
    return url


def variant_thumbnail(request, product, color):
    images = list(product.productimage_set.all())
    if not images:
        return ""
    image = images[0]
    if product.studio_asset_id and color:
        tone = color.lower().replace(" ", "")
        prefix = f"{product.studio_asset_id}-{tone}-front"
        image = next((photo for photo in images
                      if photo.image.name.split("/")[-1].startswith(prefix)), image)
    return build_media_url(request, image.thumbnail or image.image)


class ProductImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()
    thumbnail_url = serializers.SerializerMethodField()

    class Meta:
        model = models.ProductImage
        fields = (
            "id",
            "image_url",
            "thumbnail_url",
            "alt_text",
            "view_type",
            "sort_order",
        )

    def get_image_url(self, obj):
        return build_media_url(self.context.get("request"), obj.image)

    def get_thumbnail_url(self, obj):
        return build_media_url(self.context.get("request"), obj.thumbnail)


class ProductVariantSerializer(serializers.ModelSerializer):
    effective_price = serializers.SerializerMethodField()

    class Meta:
        model = models.ProductVariant
        fields = (
            "id",
            "size",
            "color_name",
            "color_hex",
            "sku",
            "stock_quantity",
            "price_override",
            "effective_price",
        )

    def get_effective_price(self, obj):
        promos = self.context.get("_active_promotions")
        if promos is None:
            promos = list(
                models.Promotion.objects.filter(is_active=True).prefetch_related("products")
            )
            self.context["_active_promotions"] = promos
        promo = get_best_promotion(obj.product, promos)
        amount = obj.base_price
        if promo:
            amount = apply_discount(amount, promo.discount_percent)
        return f"{amount:.2f}"


class ProductTagSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.ProductTag
        fields = ("id", "name", "slug")


class ProductListSerializer(serializers.ModelSerializer):
    price = serializers.SerializerMethodField()
    compare_at_price = serializers.SerializerMethodField()
    images = serializers.SerializerMethodField()
    primary_image = serializers.SerializerMethodField()
    secondary_image = serializers.SerializerMethodField()
    available_colors = serializers.SerializerMethodField()
    available_sizes = serializers.SerializerMethodField()
    total_stock = serializers.SerializerMethodField()
    discount_percent = serializers.SerializerMethodField()
    promotion_name = serializers.SerializerMethodField()
    detail_url = serializers.SerializerMethodField()

    class Meta:
        model = models.Product
        fields = (
            "id",
            "name",
            "slug",
            "price",
            "compare_at_price",
            "discount_percent",
            "promotion_name",
            "gender",
            "category",
            "collection",
            "in_stock",
            "is_featured",
            "is_new_arrival",
            "studio_asset_id",
            "primary_image",
            "secondary_image",
            "images",
            "available_colors",
            "available_sizes",
            "total_stock",
            "detail_url",
        )

    def _active_promotion(self, obj):
        promos = self.context.get("_active_promotions")
        if promos is None:
            promos = list(
                models.Promotion.objects.filter(is_active=True).prefetch_related("products")
            )
            self.context["_active_promotions"] = promos
        return get_best_promotion(obj, promos)

    def get_price(self, obj):
        promo = self._active_promotion(obj)
        if promo:
            return f"{apply_discount(obj.price, promo.discount_percent):.2f}"
        return f"{obj.price:.2f}"

    def get_compare_at_price(self, obj):
        promo = self._active_promotion(obj)
        if promo:
            return f"{obj.price:.2f}"
        if obj.compare_at_price is not None:
            return f"{obj.compare_at_price:.2f}"
        return None

    def get_promotion_name(self, obj):
        promo = self._active_promotion(obj)
        return promo.name if promo else ""

    def _ordered_images(self, obj):
        return list(obj.productimage_set.all())

    def get_images(self, obj):
        return ProductImageSerializer(
            self._ordered_images(obj), many=True, context=self.context
        ).data

    def get_primary_image(self, obj):
        images = self._ordered_images(obj)
        if not images:
            return ""
        return build_media_url(self.context.get("request"), images[0].image)

    def get_secondary_image(self, obj):
        images = self._ordered_images(obj)
        if len(images) < 2:
            return ""
        on_model = next((im for im in images if im.view_type == "editorial"), None)
        chosen = on_model or images[1]
        return build_media_url(self.context.get("request"), chosen.image)

    def get_available_colors(self, obj):
        seen = {}
        for variant in obj.variants.all():
            key = variant.color_name
            if key not in seen:
                seen[key] = {
                    "name": variant.color_name,
                    "hex": variant.color_hex,
                    "in_stock": variant.stock_quantity > 0,
                }
            elif variant.stock_quantity > 0:
                seen[key]["in_stock"] = True
        return list(seen.values())

    def get_available_sizes(self, obj):
        seen = {}
        for variant in obj.variants.all():
            key = variant.size
            if key not in seen:
                seen[key] = {
                    "size": variant.size,
                    "in_stock": variant.stock_quantity > 0,
                }
            elif variant.stock_quantity > 0:
                seen[key]["in_stock"] = True
        return list(seen.values())

    def get_total_stock(self, obj):
        variants = list(obj.variants.all())
        if not variants:
            return 10 if obj.in_stock else 0
        return sum(v.stock_quantity for v in variants)

    def get_discount_percent(self, obj):
        promo = self._active_promotion(obj)
        if promo:
            return promo.discount_percent
        if obj.compare_at_price and obj.compare_at_price > obj.price:
            pct = ((obj.compare_at_price - obj.price) / obj.compare_at_price) * Decimal("100")
            return int(round(pct))
        return 0

    def get_detail_url(self, obj):
        return f"/product/{obj.slug}"


class ProductDetailSerializer(ProductListSerializer):
    variants = ProductVariantSerializer(many=True, read_only=True)
    tags = ProductTagSerializer(many=True, read_only=True)

    class Meta(ProductListSerializer.Meta):
        fields = ProductListSerializer.Meta.fields + (
            "description",
            "material_info",
            "care_info",
            "date_added",
            "date_updated",
            "tags",
            "variants",
        )


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.User
        fields = ("id", "email", "first_name", "last_name", "is_staff")
        read_only_fields = ("id", "email", "is_staff")


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    first_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    last_name = serializers.CharField(max_length=150, required=False, allow_blank=True)

    def validate_email(self, value):
        normalized = models.User.objects.normalize_email(value)
        if models.User.objects.filter(email__iexact=normalized).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return normalized

    def validate_password(self, value):
        validate_password(value)
        return value


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)


class ProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.User
        fields = ("first_name", "last_name")


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)

    def validate_new_password(self, value):
        validate_password(value, user=self.context.get("user"))
        return value


class AddressSerializer(serializers.ModelSerializer):
    country_display = serializers.CharField(source="get_country_display", read_only=True)

    class Meta:
        model = models.Address
        fields = (
            "id",
            "name",
            "phone",
            "address1",
            "address2",
            "zip_code",
            "city",
            "country",
            "country_display",
        )


class OrderSerializer(serializers.ModelSerializer):
    status_label = serializers.CharField(source="get_status_display", read_only=True)
    payment_method_label = serializers.CharField(
        source="get_payment_method_display", read_only=True
    )
    delivery_method_label = serializers.CharField(
        source="get_delivery_method_display", read_only=True
    )
    items = serializers.SerializerMethodField()
    item_count = serializers.SerializerMethodField()

    class Meta:
        model = models.Order
        fields = (
            "id",
            "status",
            "status_label",
            "payment_method",
            "payment_method_label",
            "delivery_method",
            "delivery_method_label",
            "subtotal",
            "shipping_cost",
            "total",
            "billing_name",
            "billing_address1",
            "billing_address2",
            "billing_zip_code",
            "billing_city",
            "billing_country",
            "shipping_name",
            "shipping_phone",
            "shipping_address1",
            "shipping_address2",
            "shipping_zip_code",
            "shipping_city",
            "shipping_country",
            "date_added",
            "date_updated",
            "item_count",
            "items",
        )

    def get_item_count(self, obj):
        return obj.lines.count()

    def get_items(self, obj):
        request = self.context.get("request")
        grouped = {}
        for line in obj.lines.select_related("product", "variant").prefetch_related(
            "product__productimage_set"
        ):
            key = (line.product_id, line.variant_id or 0, line.size_snapshot, line.color_snapshot)
            unit_price = line.unit_price if line.unit_price is not None else line.product.price
            if key not in grouped:
                image_url = variant_thumbnail(request, line.product, line.color_snapshot)
                grouped[key] = {
                    "product_id": line.product_id,
                    "product_name": line.product.name,
                    "product_slug": line.product.slug,
                    "image_url": image_url,
                    "size": line.size_snapshot,
                    "color": line.color_snapshot,
                    "unit_price": f"{unit_price:.2f}",
                    "quantity": 0,
                    "line_subtotal": Decimal("0.00"),
                    "status": line.get_status_display(),
                }
            grouped[key]["quantity"] += 1
            grouped[key]["line_subtotal"] += unit_price

        result = []
        for entry in grouped.values():
            entry["line_subtotal"] = f"{entry['line_subtotal']:.2f}"
            result.append(entry)
        return result


class WishlistItemSerializer(serializers.ModelSerializer):
    product = ProductListSerializer(read_only=True)

    class Meta:
        model = models.WishlistItem
        fields = ("id", "product", "created_at")
