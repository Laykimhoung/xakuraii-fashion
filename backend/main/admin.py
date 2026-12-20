from django import forms
from django.contrib import admin, messages
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin
from django.db.models import F, Sum
from django.http import HttpResponseRedirect
from django.shortcuts import get_object_or_404
from django.urls import path, reverse
from django.utils.html import format_html
from django.utils.text import slugify

from . import models
from .services.pricing import apply_discount, get_best_promotion

admin.site.site_header = "Xakuraii Fashion Administration"
admin.site.site_title = "Xakuraii Fashion Admin"
admin.site.index_title = "Store Dashboard"


def _build_unique_sku(product, color_name, size, exclude_pk=None):
    product_part = slugify(getattr(product, "slug", "") or getattr(product, "name", "") or "item").upper()[:12]
    color_part = slugify(color_name or "std").upper()[:8]
    size_part = slugify(size or "one").upper()[:6]
    base = f"{product_part}-{color_part}-{size_part}"
    candidate = base[:64]
    counter = 2
    qs = models.ProductVariant.objects.all()
    if exclude_pk:
        qs = qs.exclude(pk=exclude_pk)
    while qs.filter(sku=candidate).exists():
        suffix = f"-{counter}"
        candidate = f"{base[:64 - len(suffix)]}{suffix}"
        counter += 1
    return candidate


class ProductVariantForm(forms.ModelForm):
    sku = forms.CharField(
        max_length=64,
        required=False,
        help_text="Leave blank to auto-generate a unique code.",
    )

    class Meta:
        model = models.ProductVariant
        fields = "__all__"

    def clean_sku(self):
        sku = (self.cleaned_data.get("sku") or "").strip()
        if sku:
            return sku
        product = self.cleaned_data.get("product") or getattr(self.instance, "product", None)
        color = self.cleaned_data.get("color_name") or "std"
        size = self.cleaned_data.get("size") or "one"
        if product is not None:
            return _build_unique_sku(product, color, size, exclude_pk=self.instance.pk)
        return ""

    def save(self, commit=True):
        instance = super().save(commit=False)
        if not instance.sku and instance.product_id:
            instance.sku = _build_unique_sku(
                instance.product,
                instance.color_name,
                instance.size,
                exclude_pk=instance.pk,
            )
        if commit:
            instance.save()
        return instance


class StockLevelFilter(admin.SimpleListFilter):
    title = "stock level"
    parameter_name = "stock_level"

    def lookups(self, request, model_admin):
        return (
            ("out", "Out of stock (0)"),
            ("low", "Low stock (1–5)"),
            ("healthy", "In stock (6+)"),
        )

    def queryset(self, request, queryset):
        if self.value() == "out":
            return queryset.filter(stock_quantity=0)
        if self.value() == "low":
            return queryset.filter(stock_quantity__gte=1, stock_quantity__lte=5)
        if self.value() == "healthy":
            return queryset.filter(stock_quantity__gt=5)
        return queryset


class ProductStockFilter(admin.SimpleListFilter):
    title = "stock status"
    parameter_name = "stock_status"

    def lookups(self, request, model_admin):
        return (
            ("out", "Out of stock (0 units)"),
            ("low", "Has low stock (1–5 units)"),
            ("in", "In stock"),
        )

    def queryset(self, request, queryset):
        annotated = queryset.annotate(total_units=Sum("variants__stock_quantity"))
        if self.value() == "out":
            return annotated.filter(total_units=0) | annotated.filter(total_units__isnull=True)
        if self.value() == "low":
            return annotated.filter(variants__stock_quantity__lte=5).distinct()
        if self.value() == "in":
            return annotated.filter(total_units__gt=0)
        return queryset


class PlacementFilter(admin.SimpleListFilter):
    title = "where it appears"
    parameter_name = "placement"

    def lookups(self, request, model_admin):
        return (
            ("shop", "Shop only"),
            ("studio", "Shop + Try-On Studio"),
        )

    def queryset(self, request, queryset):
        if self.value() == "shop":
            return queryset.filter(studio_asset_id="")
        if self.value() == "studio":
            return queryset.exclude(studio_asset_id="")
        return queryset


class ProductVariantInline(admin.TabularInline):
    model = models.ProductVariant
    form = ProductVariantForm
    extra = 1
    fields = ("color_name", "size", "stock_quantity", "price_override", "color_hex", "sku")
    verbose_name = "Size & Color Stock"
    verbose_name_plural = "Sizes, Colors & Stock (Add at least one row)"


class ProductImageInline(admin.TabularInline):
    model = models.ProductImage
    extra = 1
    fields = ("preview", "image", "view_type", "sort_order", "alt_text")
    readonly_fields = ("preview",)
    verbose_name = "Photo"
    verbose_name_plural = "Product Photos (Sort order 0 is the main shop photo)"

    def preview(self, obj):
        src = obj.thumbnail.url if obj.thumbnail else (obj.image.url if obj.image else "")
        if src:
            return format_html(
                '<img src="{}" style="height:56px;width:44px;object-fit:cover;border-radius:3px;border:1px solid #d3cfc5;" />',
                src,
            )
        return format_html('<span class="xf-muted">New</span>')

    preview.short_description = "Preview"


@admin.register(models.Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "photo_thumb",
        "name",
        "gender_badge",
        "category",
        "price_display",
        "stock_summary",
        "placement_badge",
        "active",
        "is_new_arrival",
        "is_featured",
    )
    list_display_links = ("photo_thumb", "name")
    list_filter = (
        PlacementFilter,
        ProductStockFilter,
        "gender",
        "category",
        "active",
        "is_new_arrival",
        "is_featured",
    )
    list_editable = ("active", "is_new_arrival", "is_featured")
    search_fields = ("name", "slug", "collection", "description")
    prepopulated_fields = {"slug": ("name",)}
    autocomplete_fields = ("tags",)
    inlines = (ProductVariantInline, ProductImageInline)
    list_per_page = 25
    save_on_top = True
    actions = (
        "make_active",
        "make_hidden",
        "mark_new_arrival",
        "unmark_new_arrival",
    )
    fieldsets = (
        (
            "Basic Details",
            {
                "description": (
                    "Fill in the name, category, gender, and price. "
                    "The web link (slug) fills in automatically."
                ),
                "fields": (
                    ("name", "slug"),
                    ("gender", "category"),
                    ("price", "compare_at_price"),
                    "description",
                ),
            },
        ),
        (
            "Shop Visibility & Labels",
            {
                "fields": (
                    ("active", "in_stock"),
                    ("is_new_arrival", "is_featured"),
                    ("collection", "tags"),
                ),
            },
        ),
        (
            "Material & Care (Optional)",
            {
                "classes": ("collapse",),
                "fields": ("material_info", "care_info"),
            },
        ),
        (
            "Try-On Studio Link (Leave blank for regular shop items)",
            {
                "classes": ("collapse",),
                "description": (
                    "Clothes you add here automatically appear in the Shop. "
                    "They do NOT appear in the interactive Try-On Studio unless "
                    "linked to pre-fitted mannequin images."
                ),
                "fields": ("studio_asset_id",),
            },
        ),
    )

    def get_queryset(self, request):
        return (
            super()
            .get_queryset(request)
            .annotate(_total_stock=Sum("variants__stock_quantity"))
            .prefetch_related("productimage_set")
        )

    def photo_thumb(self, obj):
        first_img = next(iter(obj.productimage_set.all()), None)
        src = ""
        if first_img:
            src = first_img.thumbnail.url if first_img.thumbnail else first_img.image.url
        if src:
            return format_html(
                '<img src="{}" class="xf-table-thumb" alt="{}" />',
                src,
                obj.name,
            )
        return format_html('<span class="xf-table-thumb-empty">No photo</span>')

    photo_thumb.short_description = "Photo"

    def gender_badge(self, obj):
        return obj.get_gender_display()

    gender_badge.short_description = "For"
    gender_badge.admin_order_field = "gender"

    def price_display(self, obj):
        promo = get_best_promotion(obj)
        if promo:
            sale = apply_discount(obj.price, promo.discount_percent)
            return format_html(
                '<span style="white-space:nowrap;"><strong>${}</strong> '
                '<span class="xf-muted" style="text-decoration:line-through;">${}</span> '
                '<span class="xf-pill xf-pill-danger">-{}%</span></span>',
                f"{sale:.2f}",
                f"{obj.price:.2f}",
                promo.discount_percent,
            )
        return f"${obj.price:.2f}"

    price_display.short_description = "Price"
    price_display.admin_order_field = "price"

    def stock_summary(self, obj):
        total = obj._total_stock or 0
        if total == 0:
            return format_html('<span class="xf-pill xf-pill-danger">Out (0)</span>')
        if total <= 5:
            return format_html('<span class="xf-pill xf-pill-warn">Low ({})</span>', total)
        return format_html('<span class="xf-pill xf-pill-ok">{} left</span>', total)

    stock_summary.short_description = "Total Stock"
    stock_summary.admin_order_field = "_total_stock"

    def placement_badge(self, obj):
        if obj.studio_asset_id:
            return format_html('<span class="xf-pill xf-pill-champagne">Shop + Try-On</span>')
        return format_html('<span class="xf-pill xf-pill-neutral">Shop only</span>')

    placement_badge.short_description = "Where It Appears"

    @admin.action(description="Show selected items in the shop")
    def make_active(self, request, queryset):
        updated = queryset.update(active=True)
        self.message_user(request, f"{updated} item(s) are now visible in the shop.", messages.SUCCESS)

    @admin.action(description="Hide selected items from the shop")
    def make_hidden(self, request, queryset):
        updated = queryset.update(active=False)
        self.message_user(request, f"{updated} item(s) hidden from the shop.", messages.SUCCESS)

    @admin.action(description="Mark as New Arrival")
    def mark_new_arrival(self, request, queryset):
        updated = queryset.update(is_new_arrival=True)
        self.message_user(request, f"{updated} item(s) marked as New Arrival.", messages.SUCCESS)

    @admin.action(description="Remove New Arrival label")
    def unmark_new_arrival(self, request, queryset):
        updated = queryset.update(is_new_arrival=False)
        self.message_user(request, f"Removed New Arrival label from {updated} item(s).", messages.SUCCESS)


@admin.register(models.ProductVariant)
class ProductVariantAdmin(admin.ModelAdmin):
    form = ProductVariantForm
    list_display = (
        "product",
        "color_swatch",
        "size",
        "effective_price_display",
        "stock_quantity",
        "stock_badge",
        "sku",
    )
    list_editable = ("stock_quantity",)
    list_filter = (StockLevelFilter, "product__gender", "product__category", "size")
    search_fields = ("product__name", "color_name", "size", "sku")
    autocomplete_fields = ("product",)
    list_per_page = 35
    ordering = ("stock_quantity", "product__name", "color_name", "size")
    actions = ("add_10_stock", "add_25_stock", "set_out_of_stock")

    def color_swatch(self, obj):
        return format_html(
            '<span class="xf-color-cell">'
            '<span class="xf-color-dot" style="background:{};"></span>{}'
            "</span>",
            obj.color_hex or "#18191D",
            obj.color_name,
        )

    color_swatch.short_description = "Color"
    color_swatch.admin_order_field = "color_name"

    def effective_price_display(self, obj):
        return f"${obj.effective_price:.2f}"

    effective_price_display.short_description = "Price"

    def stock_badge(self, obj):
        if obj.stock_quantity == 0:
            return format_html('<span class="xf-pill xf-pill-danger">Out of stock</span>')
        if obj.stock_quantity <= 5:
            return format_html('<span class="xf-pill xf-pill-warn">Low stock</span>')
        return format_html('<span class="xf-pill xf-pill-ok">In stock</span>')

    stock_badge.short_description = "Status"

    def _sync_touched_products(self, product_ids):
        for pid in product_ids:
            has_stock = models.ProductVariant.objects.filter(
                product_id=pid, stock_quantity__gt=0
            ).exists()
            models.Product.objects.filter(pk=pid).update(in_stock=has_stock)

    @admin.action(description="Add +10 units to selected stock rows")
    def add_10_stock(self, request, queryset):
        pids = set(queryset.values_list("product_id", flat=True))
        updated = queryset.update(stock_quantity=F("stock_quantity") + 10)
        self._sync_touched_products(pids)
        self.message_user(request, f"Added +10 units to {updated} row(s).", messages.SUCCESS)

    @admin.action(description="Add +25 units to selected stock rows")
    def add_25_stock(self, request, queryset):
        pids = set(queryset.values_list("product_id", flat=True))
        updated = queryset.update(stock_quantity=F("stock_quantity") + 25)
        self._sync_touched_products(pids)
        self.message_user(request, f"Added +25 units to {updated} row(s).", messages.SUCCESS)

    @admin.action(description="Set selected stock rows to 0 (Out of stock)")
    def set_out_of_stock(self, request, queryset):
        pids = set(queryset.values_list("product_id", flat=True))
        updated = queryset.update(stock_quantity=0)
        self._sync_touched_products(pids)
        self.message_user(request, f"Marked {updated} row(s) as out of stock.", messages.WARNING)


@admin.register(models.ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "topic_badge",
        "email_link",
        "short_message",
        "created_at",
        "status",
    )
    list_editable = ("status",)
    list_filter = ("status", "topic", "created_at")
    search_fields = ("name", "email", "topic", "message", "staff_note")
    readonly_fields = ("name", "email_link", "topic", "message", "created_at")
    list_per_page = 25
    actions = ("mark_read", "mark_replied", "mark_unread")
    fieldsets = (
        (
            "Customer Message",
            {
                "fields": (
                    ("name", "email_link"),
                    ("topic", "created_at"),
                    "message",
                )
            },
        ),
        (
            "Staff Follow-up",
            {
                "fields": ("status", "staff_note"),
            },
        ),
    )

    def has_add_permission(self, request):
        return False

    def topic_badge(self, obj):
        label = obj.topic or "General"
        return format_html('<span class="xf-pill xf-pill-neutral">{}</span>', label)

    topic_badge.short_description = "Topic"
    topic_badge.admin_order_field = "topic"

    def email_link(self, obj):
        if obj.email:
            return format_html('<a href="mailto:{}">{}</a>', obj.email, obj.email)
        return format_html('<span class="xf-muted">Not provided</span>')

    email_link.short_description = "Email"

    def short_message(self, obj):
        text = obj.message.strip()
        return text if len(text) <= 72 else f"{text[:69]}..."

    short_message.short_description = "Message"

    @admin.action(description="Mark selected messages as Read")
    def mark_read(self, request, queryset):
        updated = queryset.update(status=models.ContactMessage.STATUS_READ)
        self.message_user(request, f"Marked {updated} message(s) as Read.", messages.SUCCESS)

    @admin.action(description="Mark selected messages as Replied")
    def mark_replied(self, request, queryset):
        updated = queryset.update(status=models.ContactMessage.STATUS_REPLIED)
        self.message_user(request, f"Marked {updated} message(s) as Replied.", messages.SUCCESS)

    @admin.action(description="Mark selected messages as Unread")
    def mark_unread(self, request, queryset):
        updated = queryset.update(status=models.ContactMessage.STATUS_NEW)
        self.message_user(request, f"Marked {updated} message(s) as Unread.", messages.INFO)


@admin.register(models.ProductTag)
class ProductTagAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "active")
    list_filter = ("active",)
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}


@admin.register(models.ProductImage)
class ProductImageAdmin(admin.ModelAdmin):
    list_display = ("thumbnail_tag", "product_name", "view_type", "sort_order")
    list_filter = ("view_type",)
    readonly_fields = ("thumbnail",)
    search_fields = ("product__name",)
    autocomplete_fields = ("product",)

    def thumbnail_tag(self, obj):
        src = obj.thumbnail.url if obj.thumbnail else (obj.image.url if obj.image else "")
        if src:
            return format_html('<img src="{}" class="xf-table-thumb" />', src)
        return "-"

    thumbnail_tag.short_description = "Photo"

    def product_name(self, obj):
        return obj.product.name

    product_name.short_description = "Clothing Item"


@admin.register(models.User)
class UserAdmin(DjangoUserAdmin):
    fieldsets = (
        (None, {"fields": ("email", "password")}),
        ("Personal info", {"fields": ("first_name", "last_name")}),
        (
            "Permissions",
            {
                "fields": (
                    "is_active",
                    "is_staff",
                    "is_superuser",
                    "groups",
                    "user_permissions",
                )
            },
        ),
        ("Important dates", {"fields": ("last_login", "date_joined")}),
    )
    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": ("email", "password1", "password2"),
            },
        ),
    )
    list_display = ("email", "first_name", "last_name", "is_staff", "is_active")
    search_fields = ("email", "first_name", "last_name")
    ordering = ("email",)


class BasketLineInline(admin.TabularInline):
    model = models.BasketLine
    raw_id_fields = ("product",)


@admin.register(models.Basket)
class BasketAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "status", "count")
    list_editable = ("status",)
    list_filter = ("status",)
    inlines = (BasketLineInline,)


class OrderLineInline(admin.TabularInline):
    model = models.OrderLine
    extra = 0
    fields = ("product", "color_snapshot", "size_snapshot", "unit_price", "status")
    raw_id_fields = ("product",)


@admin.register(models.Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "order_code",
        "shipping_name",
        "shipping_phone",
        "total_display",
        "payment_method",
        "delivery_method",
        "status",
        "date_added",
    )
    list_display_links = ("order_code", "shipping_name")
    list_editable = ("status",)
    list_filter = (
        "status",
        "payment_method",
        "delivery_method",
        "shipping_country",
        "date_added",
    )
    search_fields = ("id", "shipping_name", "shipping_phone", "user__email")
    inlines = (OrderLineInline,)
    actions = ("mark_paid", "mark_done")
    fieldsets = (
        (
            "Order Summary",
            {
                "fields": (
                    ("user", "status"),
                    ("payment_method", "delivery_method"),
                    ("subtotal", "shipping_cost", "total"),
                )
            },
        ),
        (
            "Delivery Details",
            {
                "fields": (
                    ("shipping_name", "shipping_phone"),
                    "shipping_address1",
                    "shipping_address2",
                    ("shipping_city", "shipping_zip_code", "shipping_country"),
                )
            },
        ),
        (
            "Billing Details",
            {
                "classes": ("collapse",),
                "fields": (
                    "billing_name",
                    "billing_address1",
                    "billing_address2",
                    ("billing_city", "billing_zip_code", "billing_country"),
                ),
            },
        ),
    )

    def order_code(self, obj):
        return f"#{obj.id}"

    order_code.short_description = "Order"
    order_code.admin_order_field = "id"

    def total_display(self, obj):
        return f"${obj.total:.2f}"

    total_display.short_description = "Total"
    total_display.admin_order_field = "total"

    @admin.action(description="Mark selected orders as Paid")
    def mark_paid(self, request, queryset):
        updated = queryset.update(status=models.Order.PAID)
        self.message_user(request, f"Marked {updated} order(s) as Paid.", messages.SUCCESS)

    @admin.action(description="Mark selected orders as Done")
    def mark_done(self, request, queryset):
        updated = queryset.update(status=models.Order.DONE)
        self.message_user(request, f"Marked {updated} order(s) as Done.", messages.SUCCESS)


@admin.register(models.Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = ("name", "phone", "user", "city", "country")
    list_filter = ("country",)
    search_fields = ("name", "phone", "city", "user__email")


@admin.register(models.WishlistItem)
class WishlistItemAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "product", "created_at")
    search_fields = ("user__email", "product__name")


@admin.register(models.Promotion)
class PromotionAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "discount_badge",
        "applies_to_label",
        "status_badge",
        "quick_toggle_button",
        "updated_at",
    )
    list_filter = ("is_active", "scope")
    search_fields = ("name",)
    filter_horizontal = ("products",)
    actions = ("close_promotions", "reopen_promotions")
    fieldsets = (
        (
            "Promotion Details",
            {
                "description": (
                    "Create a percentage discount (1% to 90%). While open, the Shop, "
                    "Product pages, Cart, and Checkout automatically use the sale price. "
                    "Click Close anytime to return prices to normal."
                ),
                "fields": ("name", "discount_percent", "is_active"),
            },
        ),
        (
            "Which Clothes Get This Discount?",
            {
                "fields": ("scope", "products"),
            },
        ),
    )

    def get_urls(self):
        urls = super().get_urls()
        custom = [
            path(
                "<int:pk>/toggle/",
                self.admin_site.admin_view(self.toggle_promotion_view),
                name="main_promotion_toggle",
            ),
        ]
        return custom + urls

    def toggle_promotion_view(self, request, pk):
        promo = get_object_or_404(models.Promotion, pk=pk)
        if not self.has_change_permission(request, promo):
            self.message_user(request, "You don't have permission to change promotions.", messages.ERROR)
            return HttpResponseRedirect(reverse("admin:main_promotion_changelist"))
        promo.is_active = not promo.is_active
        promo.save(update_fields=["is_active", "updated_at"])
        if promo.is_active:
            self.message_user(
                request,
                f'Reopened "{promo.name}" ({promo.discount_percent}% off).',
                messages.SUCCESS,
            )
        else:
            self.message_user(
                request,
                f'Closed "{promo.name}". Prices are back to normal.',
                messages.WARNING,
            )
        next_url = request.GET.get("next") or ""
        if next_url.startswith("/") and not next_url.startswith("//"):
            return HttpResponseRedirect(next_url)
        return HttpResponseRedirect(reverse("admin:main_promotion_changelist"))

    def discount_badge(self, obj):
        return format_html('<span class="xf-pill xf-pill-champagne">{}% OFF</span>', obj.discount_percent)

    discount_badge.short_description = "Discount"
    discount_badge.admin_order_field = "discount_percent"

    def applies_to_label(self, obj):
        if obj.scope == models.Promotion.SCOPE_PRODUCTS:
            count = obj.products.count()
            return f"{count} selected item(s)"
        return obj.get_scope_display()

    applies_to_label.short_description = "Applies To"

    def status_badge(self, obj):
        if obj.is_active:
            return format_html('<span class="xf-pill xf-pill-ok">Open</span>')
        return format_html('<span class="xf-pill xf-pill-neutral">Closed</span>')

    status_badge.short_description = "Status"
    status_badge.admin_order_field = "is_active"

    def quick_toggle_button(self, obj):
        url = reverse("admin:main_promotion_toggle", args=[obj.pk])
        if obj.is_active:
            return format_html(
                '<a href="{}" class="xf-row-action xf-action-close">Close</a>',
                url,
            )
        return format_html(
            '<a href="{}" class="xf-row-action xf-action-reopen">Reopen</a>',
            url,
        )

    quick_toggle_button.short_description = "Action"

    @admin.action(description="Close selected promotions (end discount now)")
    def close_promotions(self, request, queryset):
        updated = queryset.update(is_active=False)
        self.message_user(
            request,
            f"Closed {updated} promotion(s). Prices are back to normal.",
            messages.WARNING,
        )

    @admin.action(description="Reopen selected promotions")
    def reopen_promotions(self, request, queryset):
        updated = queryset.update(is_active=True)
        self.message_user(
            request,
            f"Reopened {updated} promotion(s).",
            messages.SUCCESS,
        )
