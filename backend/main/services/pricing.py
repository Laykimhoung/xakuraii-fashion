"""Centralized pricing and Cambodia shipping rules."""

from decimal import Decimal

FREE_SHIPPING_THRESHOLD = Decimal("50.00")
STANDARD_SHIPPING_FEE = Decimal("2.50")
EXPRESS_SHIPPING_FEE = Decimal("5.00")


def calculate_shipping(subtotal: Decimal, delivery_method: str = "standard") -> Decimal:
    """Return authoritative shipping fee in USD for Cambodia delivery."""
    if delivery_method == "express":
        return EXPRESS_SHIPPING_FEE
    if subtotal == Decimal("0.00") or subtotal >= FREE_SHIPPING_THRESHOLD:
        return Decimal("0.00")
    return STANDARD_SHIPPING_FEE
