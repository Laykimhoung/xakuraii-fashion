from decimal import Decimal

from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from main import models
from main.api import serializers
from main.services.pricing import (
    EXPRESS_SHIPPING_FEE,
    FREE_SHIPPING_THRESHOLD,
    STANDARD_SHIPPING_FEE,
    calculate_shipping,
)


def merge_baskets(source, target):
    if not source or not target or source.id == target.id:
        return
    for line in source.basketline_set.select_related("product", "variant").all():
        existing, created = models.BasketLine.objects.get_or_create(
            basket=target,
            product=line.product,
            variant=line.variant,
            defaults={"quantity": line.quantity},
        )
        if not created:
            new_qty = existing.quantity + line.quantity
            if line.variant:
                new_qty = min(new_qty, max(1, line.variant.stock_quantity))
            existing.quantity = new_qty
            existing.save(update_fields=["quantity"])
    source.status = models.Basket.SUBMITTED
    source.save(update_fields=["status"])


def get_or_create_open_basket(request, create=False):
    basket = getattr(request, "basket", None)
    if basket and basket.status != models.Basket.OPEN:
        basket = None

    if request.user.is_authenticated:
        user_basket = (
            models.Basket.objects.filter(
                user=request.user, status=models.Basket.OPEN
            )
            .order_by("-id")
            .first()
        )
        if basket and user_basket and basket.id != user_basket.id:
            merge_baskets(source=basket, target=user_basket)
            basket = user_basket
            request.session["basket_id"] = basket.id
        elif basket and not user_basket:
            if basket.user_id is None:
                basket.user = request.user
                basket.save(update_fields=["user"])
        elif user_basket:
            basket = user_basket
            request.session["basket_id"] = basket.id

    if not basket and create:
        user = request.user if request.user.is_authenticated else None
        basket = models.Basket.objects.create(user=user, status=models.Basket.OPEN)
        request.session["basket_id"] = basket.id

    return basket


def serialize_cart(request, basket):
    if not basket or basket.status != models.Basket.OPEN:
        return {
            "id": None,
            "items": [],
            "item_count": 0,
            "subtotal": "0.00",
            "free_shipping_threshold": f"{FREE_SHIPPING_THRESHOLD:.2f}",
            "standard_shipping_cost": f"{STANDARD_SHIPPING_FEE:.2f}",
            "express_shipping_cost": f"{EXPRESS_SHIPPING_FEE:.2f}",
            "estimated_shipping": "0.00",
            "total": "0.00",
            "has_unavailable_items": False,
        }

    lines = (
        basket.basketline_set.select_related("product", "variant")
        .prefetch_related("product__productimage_set")
        .order_by("id")
    )
    items = []
    subtotal = Decimal("0.00")
    item_count = 0
    has_unavailable = False

    for line in lines:
        product = line.product
        variant = line.variant
        unit_price = line.unit_price
        line_subtotal = unit_price * line.quantity

        if variant is not None:
            max_available = variant.stock_quantity
            is_available = (
                product.active
                and product.in_stock
                and variant.stock_quantity >= line.quantity
                and variant.stock_quantity > 0
            )
        else:
            max_available = 10 if product.in_stock else 0
            is_available = product.active and product.in_stock

        if not is_available:
            has_unavailable = True

        images = list(product.productimage_set.all().order_by("sort_order", "id"))
        thumb = ""
        if images:
            thumb = serializers.build_media_url(
                request, images[0].thumbnail or images[0].image
            )

        items.append(
            {
                "id": line.id,
                "product_id": product.id,
                "product_name": product.name,
                "product_slug": product.slug,
                "product_image": thumb,
                "studio_asset_id": product.studio_asset_id,
                "variant_id": variant.id if variant else None,
                "size": variant.size if variant else "",
                "color_name": variant.color_name if variant else "",
                "color_hex": variant.color_hex if variant else "",
                "quantity": line.quantity,
                "unit_price": f"{unit_price:.2f}",
                "line_subtotal": f"{line_subtotal:.2f}",
                "max_available": max_available,
                "is_available": is_available,
            }
        )
        subtotal += line_subtotal
        item_count += line.quantity

    standard_cost = calculate_shipping(subtotal, "standard")
    total = subtotal + standard_cost

    return {
        "id": basket.id,
        "items": items,
        "item_count": item_count,
        "subtotal": f"{subtotal:.2f}",
        "free_shipping_threshold": f"{FREE_SHIPPING_THRESHOLD:.2f}",
        "standard_shipping_cost": f"{standard_cost:.2f}",
        "express_shipping_cost": f"{EXPRESS_SHIPPING_FEE:.2f}",
        "estimated_shipping": f"{standard_cost:.2f}",
        "total": f"{total:.2f}",
        "has_unavailable_items": has_unavailable,
    }


def validate_cart_addition(product, variant_id, quantity):
    if not product.active or not product.in_stock:
        return None, "This product is currently unavailable."

    variants = list(product.variants.all())
    variant = None
    if variants:
        if not variant_id:
            return None, f"Please select a size and color for {product.name}."
        variant = next((v for v in variants if v.id == int(variant_id)), None)
        if not variant:
            return None, f"Selected variant does not belong to {product.name}."
        if variant.stock_quantity <= 0:
            return (
                None,
                f"{product.name} ({variant.color_name} / {variant.size}) is out of stock.",
            )
        if quantity > variant.stock_quantity:
            return (
                None,
                f"Only {variant.stock_quantity} left for {product.name} ({variant.color_name} / {variant.size}).",
            )
    return variant, None


class CartAPIView(APIView):
    def get(self, request):
        basket = get_or_create_open_basket(request, create=False)
        return Response(serialize_cart(request, basket))

    def delete(self, request):
        basket = get_or_create_open_basket(request, create=False)
        if basket:
            basket.basketline_set.all().delete()
        return Response(serialize_cart(request, basket))


class CartItemsAPIView(APIView):
    def post(self, request):
        product_id = request.data.get("product_id")
        variant_id = request.data.get("variant_id")
        try:
            quantity = int(request.data.get("quantity", 1))
        except (TypeError, ValueError):
            return Response(
                {"detail": "Invalid quantity."}, status=status.HTTP_400_BAD_REQUEST
            )
        if quantity < 1:
            return Response(
                {"detail": "Quantity must be at least 1."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        product = get_object_or_404(models.Product, pk=product_id)
        basket = get_or_create_open_basket(request, create=True)
        existing = models.BasketLine.objects.filter(
            basket=basket, product=product, variant_id=variant_id or None
        ).first()
        desired_qty = quantity + (existing.quantity if existing else 0)

        variant, error = validate_cart_addition(product, variant_id, desired_qty)
        if error:
            return Response({"detail": error}, status=status.HTTP_400_BAD_REQUEST)

        if existing:
            existing.quantity = desired_qty
            existing.save(update_fields=["quantity"])
        else:
            models.BasketLine.objects.create(
                basket=basket, product=product, variant=variant, quantity=quantity
            )

        return Response(serialize_cart(request, basket), status=status.HTTP_201_CREATED)


class CartBulkAddAPIView(APIView):
    def post(self, request):
        raw_items = request.data.get("items")
        if not isinstance(raw_items, list) or not raw_items:
            return Response(
                {"detail": "Select at least one garment to add to your bag."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        basket = get_or_create_open_basket(request, create=True)
        validated = []
        errors = []

        for idx, entry in enumerate(raw_items):
            product_id = entry.get("product_id")
            variant_id = entry.get("variant_id")
            try:
                quantity = int(entry.get("quantity", 1))
            except (TypeError, ValueError):
                errors.append({"index": idx, "detail": "Invalid quantity."})
                continue
            if quantity < 1:
                errors.append({"index": idx, "detail": "Quantity must be at least 1."})
                continue

            product = models.Product.objects.filter(pk=product_id).first()
            if not product:
                errors.append({"index": idx, "detail": "Product not found."})
                continue

            existing = models.BasketLine.objects.filter(
                basket=basket, product=product, variant_id=variant_id or None
            ).first()
            desired_qty = quantity + (existing.quantity if existing else 0)
            variant, err = validate_cart_addition(product, variant_id, desired_qty)
            if err:
                errors.append(
                    {"index": idx, "product_id": product.id, "detail": err}
                )
            else:
                validated.append((product, variant, existing, quantity, desired_qty))

        if errors:
            return Response(
                {"detail": errors[0]["detail"], "errors": errors},
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            for product, variant, existing, quantity, desired_qty in validated:
                if existing:
                    existing.quantity = desired_qty
                    existing.save(update_fields=["quantity"])
                else:
                    models.BasketLine.objects.create(
                        basket=basket,
                        product=product,
                        variant=variant,
                        quantity=quantity,
                    )

        return Response(serialize_cart(request, basket), status=status.HTTP_201_CREATED)


class CartItemDetailAPIView(APIView):
    def patch(self, request, line_id):
        basket = get_or_create_open_basket(request, create=False)
        if not basket:
            return Response(
                {"detail": "Basket not found."}, status=status.HTTP_404_NOT_FOUND
            )
        line = get_object_or_404(models.BasketLine, pk=line_id, basket=basket)
        try:
            quantity = int(request.data.get("quantity", 1))
        except (TypeError, ValueError):
            return Response(
                {"detail": "Invalid quantity."}, status=status.HTTP_400_BAD_REQUEST
            )

        if quantity <= 0:
            line.delete()
            return Response(serialize_cart(request, basket))

        if line.variant and quantity > line.variant.stock_quantity:
            return Response(
                {"detail": f"Only {line.variant.stock_quantity} available in stock."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        line.quantity = quantity
        line.save(update_fields=["quantity"])
        return Response(serialize_cart(request, basket))

    def delete(self, request, line_id):
        basket = get_or_create_open_basket(request, create=False)
        if not basket:
            return Response(
                {"detail": "Basket not found."}, status=status.HTTP_404_NOT_FOUND
            )
        line = get_object_or_404(models.BasketLine, pk=line_id, basket=basket)
        line.delete()
        return Response(serialize_cart(request, basket))
