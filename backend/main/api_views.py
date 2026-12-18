from decimal import Decimal
import math

from django.contrib.auth import authenticate, login, logout, update_session_auth_hash
from django.db import transaction
from django.db.models import Prefetch, Q
from django.middleware.csrf import get_token
from django.shortcuts import get_object_or_404
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from . import api_serializers, exceptions, forms, models


FREE_SHIPPING_THRESHOLD = Decimal("250.00")
STANDARD_SHIPPING_FEE = Decimal("15.00")
EXPRESS_SHIPPING_FEE = Decimal("28.00")


def _get_or_create_open_basket(request, create=False):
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
            _merge_baskets(source=basket, target=user_basket)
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


def _merge_baskets(source, target):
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


def _serialize_cart(request, basket):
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
            thumb = api_serializers.build_media_url(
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

    standard_cost = (
        Decimal("0.00")
        if subtotal == Decimal("0.00") or subtotal >= FREE_SHIPPING_THRESHOLD
        else STANDARD_SHIPPING_FEE
    )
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


def _validate_cart_addition(product, variant_id, quantity):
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


@method_decorator(ensure_csrf_cookie, name="dispatch")
class CsrfTokenView(APIView):
    def get(self, request):
        return Response({"csrfToken": get_token(request)})


class ProductListAPIView(APIView):
    def get(self, request):
        scope = request.query_params.get("scope", "fashion")
        qs = models.Product.objects.active()
        if scope in ("fashion", "legacy"):
            qs = qs.filter(catalog_scope=scope)

        qs = qs.prefetch_related(
            "variants",
            "tags",
            Prefetch(
                "productimage_set",
                queryset=models.ProductImage.objects.order_by("sort_order", "id"),
            ),
        )

        gender = request.query_params.get("gender")
        if gender and gender in ("men", "women", "unisex"):
            if gender in ("men", "women"):
                qs = qs.filter(Q(gender=gender) | Q(gender="unisex"))
            else:
                qs = qs.filter(gender=gender)

        category = request.query_params.get("category")
        if category and category != "all":
            qs = qs.filter(category=category)

        collection = request.query_params.get("collection")
        if collection:
            qs = qs.filter(collection__iexact=collection)

        tag = request.query_params.get("tag")
        if tag and tag != "all":
            qs = qs.filter(tags__slug=tag)

        size = request.query_params.get("size")
        if size:
            qs = qs.filter(variants__size__iexact=size, variants__stock_quantity__gt=0)

        color = request.query_params.get("color")
        if color:
            qs = qs.filter(
                variants__color_name__iexact=color, variants__stock_quantity__gt=0
            )

        min_price = request.query_params.get("min_price")
        if min_price:
            try:
                qs = qs.filter(price__gte=Decimal(min_price))
            except Exception:
                pass

        max_price = request.query_params.get("max_price")
        if max_price:
            try:
                qs = qs.filter(price__lte=Decimal(max_price))
            except Exception:
                pass

        if request.query_params.get("in_stock") == "true":
            qs = qs.filter(in_stock=True)
        if request.query_params.get("featured") == "true":
            qs = qs.filter(is_featured=True)
        if request.query_params.get("new_arrival") == "true":
            qs = qs.filter(is_new_arrival=True)
        if request.query_params.get("has_3d") == "true":
            qs = qs.exclude(studio_asset_id="")

        search = (request.query_params.get("search") or "").strip()
        if search:
            qs = qs.filter(
                Q(name__icontains=search)
                | Q(description__icontains=search)
                | Q(collection__icontains=search)
                | Q(category__icontains=search)
                | Q(tags__name__icontains=search)
            )

        qs = qs.distinct()

        ordering = request.query_params.get("ordering", "featured")
        ordering_map = {
            "featured": ("-is_featured", "-is_new_arrival", "id"),
            "newest": ("-is_new_arrival", "-date_updated", "id"),
            "price": ("price", "id"),
            "-price": ("-price", "id"),
            "name": ("name", "id"),
        }
        qs = qs.order_by(*ordering_map.get(ordering, ("-is_featured", "id")))

        try:
            page = max(1, int(request.query_params.get("page", 1)))
        except ValueError:
            page = 1
        try:
            page_size = min(48, max(1, int(request.query_params.get("page_size", 12))))
        except ValueError:
            page_size = 12

        total_count = qs.count()
        total_pages = max(1, math.ceil(total_count / page_size))
        if page > total_pages:
            page = total_pages
        start = (page - 1) * page_size
        items = list(qs[start : start + page_size])

        serializer = api_serializers.ProductListSerializer(
            items, many=True, context={"request": request}
        )

        # Build filter facets from active fashion catalog
        facet_qs = models.Product.objects.active().filter(catalog_scope="fashion")
        collections = sorted(
            {c for c in facet_qs.values_list("collection", flat=True) if c}
        )
        categories = [
            {"value": key, "label": label}
            for key, label in models.Product.CATEGORY_CHOICES
            if key != "general"
            and facet_qs.filter(category=key).exists()
        ]
        raw_sizes = (
            models.ProductVariant.objects.filter(product__in=facet_qs)
            .order_by()
            .values_list("size", flat=True)
            .distinct()
        )
        size_order = {
            s: i
            for i, s in enumerate(
                ["XS", "S", "M", "L", "XL", "24", "26", "28", "30", "32", "34", "36", "37", "38", "39", "40", "41", "42", "43", "44", "ONE"]
            )
        }
        sizes = sorted(
            set(raw_sizes),
            key=lambda s: (size_order.get(s, 999), s),
        )
        colors_qs = (
            models.ProductVariant.objects.filter(product__in=facet_qs)
            .order_by()
            .values("color_name", "color_hex")
            .distinct()
        )
        color_map = {}
        for c in colors_qs:
            if c["color_name"] not in color_map:
                color_map[c["color_name"]] = c["color_hex"]

        return Response(
            {
                "count": total_count,
                "page": page,
                "page_size": page_size,
                "total_pages": total_pages,
                "results": serializer.data,
                "facets": {
                    "collections": collections,
                    "categories": categories,
                    "sizes": sizes,
                    "colors": [
                        {"name": name, "hex": hex_code}
                        for name, hex_code in sorted(color_map.items())
                    ],
                },
            }
        )


class ProductDetailAPIView(APIView):
    def get(self, request, slug):
        product = get_object_or_404(
            models.Product.objects.active().prefetch_related(
                "variants",
                "tags",
                Prefetch(
                    "productimage_set",
                    queryset=models.ProductImage.objects.order_by("sort_order", "id"),
                ),
            ),
            slug=slug,
        )
        serializer = api_serializers.ProductDetailSerializer(
            product, context={"request": request}
        )

        related_qs = (
            models.Product.objects.active()
            .filter(catalog_scope=product.catalog_scope)
            .exclude(id=product.id)
            .filter(Q(gender=product.gender) | Q(category=product.category))
            .prefetch_related("variants", "productimage_set")
            .distinct()[:4]
        )
        related_data = api_serializers.ProductListSerializer(
            related_qs, many=True, context={"request": request}
        ).data

        data = dict(serializer.data)
        data["related_products"] = related_data
        return Response(data)


class StudioCatalogAPIView(APIView):
    def get(self, request):
        products = (
            models.Product.objects.active()
            .filter(catalog_scope="fashion")
            .exclude(studio_asset_id="")
            .prefetch_related(
                "variants",
                "tags",
                Prefetch(
                    "productimage_set",
                    queryset=models.ProductImage.objects.order_by("sort_order", "id"),
                ),
            )
            .order_by("gender", "category", "id")
        )
        serializer = api_serializers.ProductDetailSerializer(
            products, many=True, context={"request": request}
        )
        by_asset_id = {
            item["studio_asset_id"]: item for item in serializer.data if item["studio_asset_id"]
        }
        return Response(
            {
                "items": serializer.data,
                "by_asset_id": by_asset_id,
            }
        )


class CollectionsAPIView(APIView):
    def get(self, request):
        products = (
            models.Product.objects.active()
            .filter(catalog_scope="fashion")
            .prefetch_related("variants", "productimage_set")
            .order_by("-is_featured", "id")
        )
        grouped = {}
        for p in products:
            name = p.collection or "Atelier Core"
            grouped.setdefault(name, []).append(p)

        descriptions = {
            "Monolith FW26": "Architectural outerwear, structured wool tailoring, and muted ivory silhouettes built for spatial layering.",
            "Atelier Core": "Essential precision-cut garments crafted from heavyweight organic cotton, silk, and Italian technical jersey.",
            "Nocturne Capsule": "Monochromatic obsidian evening tailoring balanced with crisp ice-blue and champagne accents.",
        }

        collections = []
        for name, items in grouped.items():
            serialized = api_serializers.ProductListSerializer(
                items[:4], many=True, context={"request": request}
            ).data
            cover = next((s["primary_image"] for s in serialized if s["primary_image"]), "")
            collections.append(
                {
                    "name": name,
                    "slug": name.lower().replace(" ", "-"),
                    "description": descriptions.get(
                        name, "Curated seasonal garments from the WEARSPACE studio."
                    ),
                    "product_count": len(items),
                    "cover_image": cover,
                    "preview_products": serialized,
                }
            )

        # Curated Shop-The-Look ensembles linking real 3D studio outfits
        by_asset = {p.studio_asset_id: p for p in products if p.studio_asset_id}
        looks = []
        look_defs = [
            {
                "id": "look-monolith-men",
                "title": "Look 01 — Monolith Tailored Layer",
                "subtitle": "Men's 3D Studio Ensemble",
                "gender": "men",
                "asset_ids": ["men_jacket", "men_tshirt", "men_trousers", "men_sneakers"],
            },
            {
                "id": "look-atelier-women",
                "title": "Look 02 — Champagne Draped Silhouette",
                "subtitle": "Women's 3D Studio Ensemble",
                "gender": "women",
                "asset_ids": ["women_jacket", "women_blouse", "women_trousers", "women_sneakers"],
            },
            {
                "id": "look-nocturne-women",
                "title": "Look 03 — Nocturne Column Dress",
                "subtitle": "Women's Evening Architecture",
                "gender": "women",
                "asset_ids": ["women_dress", "women_jacket", "women_sneakers"],
            },
        ]
        for look in look_defs:
            resolved = [by_asset[aid] for aid in look["asset_ids"] if aid in by_asset]
            if resolved:
                serialized_items = api_serializers.ProductListSerializer(
                    resolved, many=True, context={"request": request}
                ).data
                total = sum(Decimal(item["price"]) for item in serialized_items)
                looks.append(
                    {
                        "id": look["id"],
                        "title": look["title"],
                        "subtitle": look["subtitle"],
                        "gender": look["gender"],
                        "cover_image": serialized_items[0]["primary_image"],
                        "total_price": f"{total:.2f}",
                        "items": serialized_items,
                    }
                )

        return Response({"collections": collections, "looks": looks})


class AuthMeAPIView(APIView):
    def get(self, request):
        if request.user.is_authenticated:
            return Response(
                {
                    "authenticated": True,
                    "user": api_serializers.UserSerializer(request.user).data,
                }
            )
        return Response({"authenticated": False, "user": None})


class RegisterAPIView(APIView):
    def post(self, request):
        serializer = api_serializers.RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        guest_basket = _get_or_create_open_basket(request, create=False)

        user = models.User.objects.create_user(
            email=serializer.validated_data["email"],
            password=serializer.validated_data["password"],
            first_name=serializer.validated_data.get("first_name", ""),
            last_name=serializer.validated_data.get("last_name", ""),
        )
        login(request, user)
        if guest_basket and guest_basket.user_id is None:
            guest_basket.user = user
            guest_basket.save(update_fields=["user"])
            request.session["basket_id"] = guest_basket.id

        return Response(
            {
                "user": api_serializers.UserSerializer(user).data,
                "cart": _serialize_cart(request, guest_basket),
            },
            status=status.HTTP_201_CREATED,
        )


class LoginAPIView(APIView):
    def post(self, request):
        serializer = api_serializers.LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        guest_basket = getattr(request, "basket", None)
        user = authenticate(
            request,
            email=serializer.validated_data["email"],
            password=serializer.validated_data["password"],
        )
        if user is None:
            return Response(
                {"detail": "Invalid email or password."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        login(request, user)
        request.basket = guest_basket
        active_basket = _get_or_create_open_basket(request, create=False)

        return Response(
            {
                "user": api_serializers.UserSerializer(user).data,
                "cart": _serialize_cart(request, active_basket),
            }
        )


class LogoutAPIView(APIView):
    def post(self, request):
        logout(request)
        return Response({"detail": "Signed out."})


class ProfileAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        serializer = api_serializers.ProfileUpdateSerializer(
            request.user, data=request.data, partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(api_serializers.UserSerializer(request.user).data)


class ChangePasswordAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = api_serializers.ChangePasswordSerializer(
            data=request.data, context={"user": request.user}
        )
        serializer.is_valid(raise_exception=True)
        if not request.user.check_password(
            serializer.validated_data["current_password"]
        ):
            return Response(
                {"current_password": ["Current password is incorrect."]},
                status=status.HTTP_400_BAD_REQUEST,
            )
        request.user.set_password(serializer.validated_data["new_password"])
        request.user.save()
        update_session_auth_hash(request, request.user)
        return Response({"detail": "Password updated successfully."})


class CartAPIView(APIView):
    def get(self, request):
        basket = _get_or_create_open_basket(request, create=False)
        return Response(_serialize_cart(request, basket))

    def delete(self, request):
        basket = _get_or_create_open_basket(request, create=False)
        if basket:
            basket.basketline_set.all().delete()
        return Response(_serialize_cart(request, basket))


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
        basket = _get_or_create_open_basket(request, create=True)
        existing = models.BasketLine.objects.filter(
            basket=basket, product=product, variant_id=variant_id or None
        ).first()
        desired_qty = quantity + (existing.quantity if existing else 0)

        variant, error = _validate_cart_addition(product, variant_id, desired_qty)
        if error:
            return Response({"detail": error}, status=status.HTTP_400_BAD_REQUEST)

        if existing:
            existing.quantity = desired_qty
            existing.save(update_fields=["quantity"])
        else:
            models.BasketLine.objects.create(
                basket=basket, product=product, variant=variant, quantity=quantity
            )

        return Response(_serialize_cart(request, basket), status=status.HTTP_201_CREATED)


class CartBulkAddAPIView(APIView):
    def post(self, request):
        raw_items = request.data.get("items")
        if not isinstance(raw_items, list) or not raw_items:
            return Response(
                {"detail": "Select at least one garment to add to your bag."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        basket = _get_or_create_open_basket(request, create=True)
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
            variant, err = _validate_cart_addition(product, variant_id, desired_qty)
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

        return Response(_serialize_cart(request, basket), status=status.HTTP_201_CREATED)


class CartItemDetailAPIView(APIView):
    def patch(self, request, line_id):
        basket = _get_or_create_open_basket(request, create=False)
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
            return Response(_serialize_cart(request, basket))

        if line.variant and quantity > line.variant.stock_quantity:
            return Response(
                {
                    "detail": f"Only {line.variant.stock_quantity} available in stock."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        line.quantity = quantity
        line.save(update_fields=["quantity"])
        return Response(_serialize_cart(request, basket))

    def delete(self, request, line_id):
        basket = _get_or_create_open_basket(request, create=False)
        if not basket:
            return Response(
                {"detail": "Basket not found."}, status=status.HTTP_404_NOT_FOUND
            )
        line = get_object_or_404(models.BasketLine, pk=line_id, basket=basket)
        line.delete()
        return Response(_serialize_cart(request, basket))


class AddressListCreateAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        addresses = models.Address.objects.filter(user=request.user).order_by("-id")
        return Response(api_serializers.AddressSerializer(addresses, many=True).data)

    def post(self, request):
        serializer = api_serializers.AddressSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        address = serializer.save(user=request.user)
        return Response(
            api_serializers.AddressSerializer(address).data,
            status=status.HTTP_201_CREATED,
        )


class AddressDetailAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        address = get_object_or_404(models.Address, pk=pk, user=request.user)
        serializer = api_serializers.AddressSerializer(
            address, data=request.data, partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(api_serializers.AddressSerializer(address).data)

    def delete(self, request, pk):
        address = get_object_or_404(models.Address, pk=pk, user=request.user)
        address.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class WishlistAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        items = (
            models.WishlistItem.objects.filter(user=request.user)
            .select_related("product")
            .prefetch_related("product__variants", "product__productimage_set")
        )
        return Response(
            {
                "items": api_serializers.WishlistItemSerializer(
                    items, many=True, context={"request": request}
                ).data,
                "product_ids": [item.product_id for item in items],
            }
        )


class WishlistToggleAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        product_id = request.data.get("product_id")
        product = get_object_or_404(models.Product.objects.active(), pk=product_id)
        existing = models.WishlistItem.objects.filter(
            user=request.user, product=product
        ).first()
        if existing:
            existing.delete()
            wishlisted = False
        else:
            models.WishlistItem.objects.create(user=request.user, product=product)
            wishlisted = True
        ids = list(
            models.WishlistItem.objects.filter(user=request.user).values_list(
                "product_id", flat=True
            )
        )
        return Response({"wishlisted": wishlisted, "product_ids": ids})


class WishlistDeleteAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, product_id):
        models.WishlistItem.objects.filter(
            user=request.user, product_id=product_id
        ).delete()
        ids = list(
            models.WishlistItem.objects.filter(user=request.user).values_list(
                "product_id", flat=True
            )
        )
        return Response({"product_ids": ids})


class CheckoutAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        basket = _get_or_create_open_basket(request, create=False)
        if not basket or basket.is_empty():
            return Response(
                {"detail": "Your shopping bag is empty."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        delivery_method = request.data.get("delivery_method", "standard")
        if delivery_method not in ("standard", "express"):
            return Response(
                {"detail": "Invalid delivery method."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        payment_method = request.data.get("payment_method", "cod")
        if payment_method not in ("cod", "simulated_card"):
            return Response(
                {"detail": "Invalid payment method."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        shipping_address = self._resolve_address(
            request.user,
            request.data.get("shipping_address_id"),
            request.data.get("shipping_address"),
            label="shipping",
        )
        if isinstance(shipping_address, Response):
            return shipping_address

        billing_same = request.data.get("billing_same_as_shipping", True)
        if billing_same:
            billing_address = shipping_address
        else:
            billing_address = self._resolve_address(
                request.user,
                request.data.get("billing_address_id"),
                request.data.get("billing_address"),
                label="billing",
            )
            if isinstance(billing_address, Response):
                return billing_address

        try:
            order = basket.create_order(
                billing_address,
                shipping_address,
                payment_method=payment_method,
                delivery_method=delivery_method,
            )
        except exceptions.BasketException as exc:
            return Response(
                {"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST
            )

        request.session.pop("basket_id", None)
        return Response(
            {
                "order": api_serializers.OrderSerializer(
                    order, context={"request": request}
                ).data
            },
            status=status.HTTP_201_CREATED,
        )

    def _resolve_address(self, user, address_id, inline_data, label="shipping"):
        if address_id:
            return get_object_or_404(models.Address, pk=address_id, user=user)
        if isinstance(inline_data, dict):
            serializer = api_serializers.AddressSerializer(data=inline_data)
            if not serializer.is_valid():
                return Response(
                    {
                        "detail": f"Please complete all required {label} address fields.",
                        "errors": serializer.errors,
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )
            return serializer.save(user=user)
        return Response(
            {"detail": f"Please select or enter a {label} address."},
            status=status.HTTP_400_BAD_REQUEST,
        )


class OrderListAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        orders = (
            models.Order.objects.filter(user=request.user)
            .prefetch_related("lines__product__productimage_set", "lines__variant")
            .order_by("-date_added", "-id")
        )
        return Response(
            api_serializers.OrderSerializer(
                orders, many=True, context={"request": request}
            ).data
        )


class OrderDetailAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        order = get_object_or_404(
            models.Order.objects.prefetch_related(
                "lines__product__productimage_set", "lines__variant"
            ),
            pk=pk,
            user=request.user,
        )
        return Response(
            api_serializers.OrderSerializer(
                order, context={"request": request}
            ).data
        )


class ContactAPIView(APIView):
    def post(self, request):
        form = forms.ContactForm(data=request.data)
        if not form.is_valid():
            return Response(
                {"detail": "Please provide your name and message.", "errors": form.errors},
                status=status.HTTP_400_BAD_REQUEST,
            )
        form.send_mail()
        return Response({"detail": "Your message has been sent to our studio concierge."})
