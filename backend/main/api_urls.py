from django.urls import path

from . import api_views


urlpatterns = [
    path("csrf/", api_views.CsrfTokenView.as_view(), name="api_csrf"),
    path("products/", api_views.ProductListAPIView.as_view(), name="api_product_list"),
    path(
        "products/<slug:slug>/",
        api_views.ProductDetailAPIView.as_view(),
        name="api_product_detail",
    ),
    path(
        "studio/catalog/",
        api_views.StudioCatalogAPIView.as_view(),
        name="api_studio_catalog",
    ),
    path(
        "collections/",
        api_views.CollectionsAPIView.as_view(),
        name="api_collections",
    ),
    path("auth/me/", api_views.AuthMeAPIView.as_view(), name="api_auth_me"),
    path("auth/register/", api_views.RegisterAPIView.as_view(), name="api_auth_register"),
    path("auth/login/", api_views.LoginAPIView.as_view(), name="api_auth_login"),
    path("auth/logout/", api_views.LogoutAPIView.as_view(), name="api_auth_logout"),
    path("auth/profile/", api_views.ProfileAPIView.as_view(), name="api_auth_profile"),
    path(
        "auth/change-password/",
        api_views.ChangePasswordAPIView.as_view(),
        name="api_auth_change_password",
    ),
    path("cart/", api_views.CartAPIView.as_view(), name="api_cart"),
    path("cart/items/", api_views.CartItemsAPIView.as_view(), name="api_cart_items"),
    path(
        "cart/items/bulk/",
        api_views.CartBulkAddAPIView.as_view(),
        name="api_cart_items_bulk",
    ),
    path(
        "cart/items/<int:line_id>/",
        api_views.CartItemDetailAPIView.as_view(),
        name="api_cart_item_detail",
    ),
    path(
        "addresses/",
        api_views.AddressListCreateAPIView.as_view(),
        name="api_addresses",
    ),
    path(
        "addresses/<int:pk>/",
        api_views.AddressDetailAPIView.as_view(),
        name="api_address_detail",
    ),
    path("wishlist/", api_views.WishlistAPIView.as_view(), name="api_wishlist"),
    path(
        "wishlist/toggle/",
        api_views.WishlistToggleAPIView.as_view(),
        name="api_wishlist_toggle",
    ),
    path(
        "wishlist/<int:product_id>/",
        api_views.WishlistDeleteAPIView.as_view(),
        name="api_wishlist_delete",
    ),
    path("checkout/", api_views.CheckoutAPIView.as_view(), name="api_checkout"),
    path("orders/", api_views.OrderListAPIView.as_view(), name="api_orders"),
    path("orders/<int:pk>/", api_views.OrderDetailAPIView.as_view(), name="api_order_detail"),
    path("contact/", api_views.ContactAPIView.as_view(), name="api_contact"),
]
