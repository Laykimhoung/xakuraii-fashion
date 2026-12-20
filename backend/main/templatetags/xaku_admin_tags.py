from decimal import Decimal

from django import template
from django.db.models import Sum

from main import models

register = template.Library()


@register.simple_tag
def xaku_dashboard_stats():
    active_products = models.Product.objects.filter(active=True)
    active_count = active_products.count()
    studio_count = active_products.exclude(studio_asset_id="").count()
    shop_only_count = active_count - studio_count

    total_stock = (
        models.ProductVariant.objects.aggregate(total=Sum("stock_quantity"))["total"]
        or 0
    )
    out_of_stock_count = models.ProductVariant.objects.filter(stock_quantity=0).count()
    low_stock_count = models.ProductVariant.objects.filter(
        stock_quantity__gte=1, stock_quantity__lte=5
    ).count()

    open_orders = models.Order.objects.filter(status__in=[models.Order.NEW, models.Order.PAID])
    total_revenue = (
        models.Order.objects.aggregate(total=Sum("total"))["total"] or Decimal("0.00")
    )

    unread_messages_count = models.ContactMessage.objects.filter(
        status=models.ContactMessage.STATUS_NEW
    ).count()
    total_messages_count = models.ContactMessage.objects.count()

    low_stock_variants = (
        models.ProductVariant.objects.select_related("product")
        .filter(stock_quantity__lte=5)
        .order_by("stock_quantity", "product__name")[:8]
    )
    recent_messages = models.ContactMessage.objects.all()[:5]
    recent_orders = models.Order.objects.select_related("user").all()[:5]
    active_promotions = list(
        models.Promotion.objects.filter(is_active=True).prefetch_related("products")[:5]
    )
    open_promotions_count = models.Promotion.objects.filter(is_active=True).count()

    return {
        "active_count": active_count,
        "studio_count": studio_count,
        "shop_only_count": shop_only_count,
        "total_stock": f"{total_stock:,}",
        "out_of_stock_count": out_of_stock_count,
        "low_stock_count": low_stock_count,
        "alert_count": out_of_stock_count + low_stock_count,
        "open_orders_count": open_orders.count(),
        "total_revenue": total_revenue,
        "unread_messages_count": unread_messages_count,
        "total_messages_count": total_messages_count,
        "open_promotions_count": open_promotions_count,
        "active_promotions": active_promotions,
        "low_stock_variants": low_stock_variants,
        "recent_messages": recent_messages,
        "recent_orders": recent_orders,
    }
