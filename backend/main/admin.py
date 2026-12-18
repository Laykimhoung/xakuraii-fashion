from django.contrib import admin
from django.utils.html import format_html
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin
from . import models

class ProductVariantInline(admin.TabularInline):
    model = models.ProductVariant
    extra = 1


class ProductImageInline(admin.TabularInline):
    model = models.ProductImage
    extra = 1
    readonly_fields = ("thumbnail",)


class ProductAdmin( admin.ModelAdmin ):
    list_display = (
        'name', 'slug', 'gender', 'category', 'catalog_scope',
        'in_stock', 'is_featured', 'is_new_arrival', 'studio_asset_id', 'price'
    )
    list_filter = (
        'catalog_scope', 'gender', 'category', 'active', 'in_stock',
        'is_featured', 'is_new_arrival', 'date_updated'
    )
    list_editable = ( 'in_stock', 'is_featured', 'is_new_arrival' )
    search_fields = ( 'name', 'slug', 'collection', 'studio_asset_id' )
    prepopulated_fields = {"slug": ("name",)}
    autocomplete_fields = ( 'tags', )
    inlines = ( ProductVariantInline, ProductImageInline )

admin.site.register( models.Product, ProductAdmin )

class ProductTagAdmin( admin.ModelAdmin ):
    list_display = ( 'name', 'slug' )
    list_filter = ( 'active', )
    search_fields = ( 'name', )
    prepopulated_fields = {"slug": ("name",)}

admin.site.register( models.ProductTag, ProductTagAdmin )

class ProductImageAdmin( admin.ModelAdmin ):
    list_display = ( 'thumbnail_tag', 'product_name' )
    readonly_fields = ( 'thumbnail', )
    search_fields = ( 'product__name', )

    def thumbnail_tag( self, obj ):
        if obj.thumbnail:
            return format_html( '<img src="%s"/>' % obj.thumbnail.url )
        return "-"
    thumbnail_tag.short_description = "Thumbnail"

    def product_name( self, obj ):
        return obj.product.name

admin.site.register( models.ProductImage, ProductImageAdmin )

@admin.register(models.User)
class UserAdmin(DjangoUserAdmin):
    fieldsets = (
        (None, {"fields": ("email", "password")}),
        ("Personal info", {"fields": ("first_name", "last_name")}),
        ("Permissions", {
            "fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")
        }),
        ("Important dates", {"fields": ("last_login", "date_joined")}),
    )

    add_fieldsets = (
            (None, {
            "classes": ("wide",),
            "fields": ("email", "password1", "password2"),
            }),
        )
    list_display = ("email", "first_name", "last_name", "is_staff")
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
    raw_id_fields = ("product",)

@admin.register(models.Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "id", "user", "status", "payment_method", "delivery_method",
        "subtotal", "shipping_cost", "total", "date_added"
    )
    list_editable = ("status",)
    list_filter = ("status", "payment_method", "delivery_method", "shipping_country", "date_added")
    inlines = (OrderLineInline,)
    fieldsets = (
        (None, {
            "fields": (
                "user", "status", "payment_method", "delivery_method",
                "subtotal", "shipping_cost", "total"
            )
        }),
        ("Billing info", {
            "fields": (
                "billing_name", "billing_address1", "billing_address2",
                "billing_zip_code", "billing_city", "billing_country",
            )
        }),
        ("Shipping info", {
            "fields": (
                "shipping_name", "shipping_address1", "shipping_address2",
                "shipping_zip_code", "shipping_city", "shipping_country",
            )
        }),
    )


@admin.register(models.WishlistItem)
class WishlistItemAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "product", "created_at")
    search_fields = ("user__email", "product__name")