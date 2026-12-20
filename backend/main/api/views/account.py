from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from main import exceptions, models
from main.api import serializers
from main.api.views.cart import get_or_create_open_basket


class AddressListCreateAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        addresses = models.Address.objects.filter(user=request.user).order_by("-id")
        return Response(serializers.AddressSerializer(addresses, many=True).data)

    def post(self, request):
        serializer = serializers.AddressSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        address = serializer.save(user=request.user)
        return Response(
            serializers.AddressSerializer(address).data,
            status=status.HTTP_201_CREATED,
        )


class AddressDetailAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        address = get_object_or_404(models.Address, pk=pk, user=request.user)
        serializer = serializers.AddressSerializer(
            address, data=request.data, partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializers.AddressSerializer(address).data)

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
                "items": serializers.WishlistItemSerializer(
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
        basket = get_or_create_open_basket(request, create=False)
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
                "order": serializers.OrderSerializer(
                    order, context={"request": request}
                ).data
            },
            status=status.HTTP_201_CREATED,
        )

    def _resolve_address(self, user, address_id, inline_data, label="shipping"):
        if address_id:
            return get_object_or_404(models.Address, pk=address_id, user=user)
        if isinstance(inline_data, dict):
            serializer = serializers.AddressSerializer(data=inline_data)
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
            serializers.OrderSerializer(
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
            serializers.OrderSerializer(order, context={"request": request}).data
        )
