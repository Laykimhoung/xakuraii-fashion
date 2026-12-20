import math
from decimal import Decimal

from django.db.models import Prefetch, Q
from django.shortcuts import get_object_or_404
from rest_framework.response import Response
from rest_framework.views import APIView

from main import models
from main.api import serializers


SIZE_ORDER = {
    s: i
    for i, s in enumerate(
        [
            "XS", "S", "M", "L", "XL",
            "24", "26", "28", "30", "32", "34",
            "36", "37", "38", "39", "40", "41", "42", "43", "44",
            "ONE",
        ]
    )
}


class ProductListAPIView(APIView):
    def get(self, request):
        qs = models.Product.objects.active().prefetch_related(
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
        color = request.query_params.get("color")
        if size or color:
            # A single variant must satisfy both filters and have stock.
            variant = {"variants__stock_quantity__gt": 0}
            if size:
                variant["variants__size__iexact"] = size
            if color:
                variant["variants__color_name__iexact"] = color
            qs = qs.filter(**variant)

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
            "newest": ("-is_new_arrival", "-date_added", "id"),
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

        serializer = serializers.ProductListSerializer(
            items, many=True, context={"request": request}
        )

        facet_qs = models.Product.objects.active()
        if gender in ("men", "women"):
            facet_qs = facet_qs.filter(gender=gender)
        collections = sorted(
            {c for c in facet_qs.values_list("collection", flat=True) if c}
        )
        categories = [
            {"value": key, "label": label}
            for key, label in models.Product.CATEGORY_CHOICES
            if facet_qs.filter(category=key).exists()
        ]
        raw_sizes = (
            models.ProductVariant.objects.filter(product__in=facet_qs)
            .order_by()
            .values_list("size", flat=True)
            .distinct()
        )
        sizes = sorted(
            set(raw_sizes),
            key=lambda s: (SIZE_ORDER.get(s, 999), s),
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
        serializer = serializers.ProductDetailSerializer(
            product, context={"request": request}
        )

        related_qs = (
            models.Product.objects.active()
            .exclude(id=product.id)
            .filter(Q(gender=product.gender) | Q(category=product.category))
            .prefetch_related("variants", "productimage_set")
            .distinct()[:4]
        )
        related_data = serializers.ProductListSerializer(
            related_qs, many=True, context={"request": request}
        ).data

        data = dict(serializer.data)
        data["related_products"] = related_data
        return Response(data)


class StudioCatalogAPIView(APIView):
    def get(self, request):
        products = (
            models.Product.objects.active()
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
        serializer = serializers.ProductDetailSerializer(
            products, many=True, context={"request": request}
        )
        by_asset_id = {
            item["studio_asset_id"]: item
            for item in serializer.data
            if item["studio_asset_id"]
        }
        return Response({"items": serializer.data, "by_asset_id": by_asset_id})


class CollectionsAPIView(APIView):
    def get(self, request):
        products = (
            models.Product.objects.active()
            .prefetch_related("variants", "productimage_set")
            .order_by("-is_featured", "id")
        )
        grouped = {}
        for p in products:
            name = p.collection or "Atelier Core"
            grouped.setdefault(name, []).append(p)

        descriptions = {
            "Monolith FW26": "Structured outerwear, tailored wool suiting, and crisp silhouettes built for effortless layering.",
            "Atelier Core": "Essential everyday garments cut from heavyweight cotton jersey, Oxford cloth, and crisp poplin.",
            "Nocturne Capsule": "Evening tailoring, draped dresses, and deep monochrome tones finished with warm champagne accents.",
        }

        collections = []
        for name, items in grouped.items():
            serialized = serializers.ProductListSerializer(
                items[:4], many=True, context={"request": request}
            ).data
            cover = next((s["primary_image"] for s in serialized if s["primary_image"]), "")
            collections.append(
                {
                    "name": name,
                    "slug": name.lower().replace(" ", "-"),
                    "description": descriptions.get(
                        name, "Curated seasonal garments from the XakuFashion studio."
                    ),
                    "product_count": len(items),
                    "cover_image": cover,
                    "preview_products": serialized,
                }
            )

        by_asset = {p.studio_asset_id: p for p in products if p.studio_asset_id}
        looks = []
        look_defs = [
            {
                "id": "look-monolith-men",
                "title": "Look 01 — Monolith Tailored Layer",
                "subtitle": "Men's Studio Ensemble",
                "gender": "men",
                "asset_ids": ["men_jacket", "men_tshirt", "men_trousers", "men_sneakers"],
            },
            {
                "id": "look-atelier-women",
                "title": "Look 02 — Champagne Draped Silhouette",
                "subtitle": "Women's Studio Ensemble",
                "gender": "women",
                "asset_ids": ["women_jacket", "women_blouse", "women_trousers", "women_sneakers"],
            },
            {
                "id": "look-nocturne-women",
                "title": "Look 03 — Nocturne Column Dress",
                "subtitle": "Women's Evening Edit",
                "gender": "women",
                "asset_ids": ["women_dress", "women_jacket", "women_sneakers"],
            },
        ]
        for look in look_defs:
            resolved = [by_asset[aid] for aid in look["asset_ids"] if aid in by_asset]
            if resolved:
                serialized_items = serializers.ProductListSerializer(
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
