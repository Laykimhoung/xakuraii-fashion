"""Centralized pricing, promotions, and Cambodia shipping rules."""

from decimal import Decimal, ROUND_HALF_UP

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


def apply_discount(amount: Decimal, discount_percent: int) -> Decimal:
    """Apply an integer percentage discount and round to 2 decimal places."""
    if not discount_percent or discount_percent <= 0:
        return amount.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    factor = (Decimal("100") - Decimal(str(discount_percent))) / Decimal("100")
    return (amount * factor).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def get_best_promotion(product, active_promotions=None):
    """Return the highest-percent active Promotion applying to `product`, or None."""
    if product is None:
        return None
    if active_promotions is None:
        from main.models import Promotion

        active_promotions = list(
            Promotion.objects.filter(is_active=True).prefetch_related("products")
        )

    best = None
    for promo in active_promotions:
        if not promo.is_active:
            continue
        if promo.scope == "all":
            matches = True
        elif promo.scope in ("men", "women"):
            matches = product.gender == promo.scope
        elif promo.scope == "products":
            matches = any(p.id == product.id for p in promo.products.all())
        else:
            matches = False

        if matches and (best is None or promo.discount_percent > best.discount_percent):
            best = promo
    return best
