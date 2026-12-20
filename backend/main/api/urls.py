from django.urls import path

from . import views

urlpatterns = [
    path("csrf/", views.CsrfTokenView.as_view(), name="api_csrf"),
    path("products/", views.ProductListAPIView.as_view(), name="api_product_list"),
    path(
        "products/<slug:slug>/",
        views.ProductDetailAPIView.as_view(),
        name="api_product_detail",
    ),
    path(
        "studio/catalog/",
        views.StudioCatalogAPIView.as_view(),
        name="api_studio_catalog",
    ),
    path("collections/", views.CollectionsAPIView.as_view(), name="api_collections"),
    path("auth/me/", views.AuthMeAPIView.as_view(), name="api_auth_me"),
    path("auth/register/", views.RegisterAPIView.as_view(), name="api_auth_register"),
    path("auth/login/", views.LoginAPIView.as_view(), name="api_auth_login"),
    path("auth/logout/", views.LogoutAPIView.as_view(), name="api_auth_logout"),
    path("auth/profile/", views.ProfileAPIView.as_view(), name="api_auth_profile"),
    path(
        "auth/change-password/",
        views.ChangePasswordAPIView.as_view(),
        name="api_auth_change_password",
    ),
    path("cart/", views.CartAPIView.as_view(), name="api_cart"),
    path("cart/items/", views.CartItemsAPIView.as_view(), name="api_cart_items"),
    path(
        "cart/items/bulk/",
        views.CartBulkAddAPIView.as_view(),
        name="api_cart_items_bulk",
    ),
    path(
        "cart/items/<int:line_id>/",
        views.CartItemDetailAPIView.as_view(),
        name="api_cart_item_detail",
    ),
    path(
        "addresses/",
        views.AddressListCreateAPIView.as_view(),
        name="api_addresses",
    ),
    path(
        "addresses/<int:pk>/",
        views.AddressDetailAPIView.as_view(),
        name="api_address_detail",
    ),
    path("wishlist/", views.WishlistAPIView.as_view(), name="api_wishlist"),
    path(
        "wishlist/toggle/",
        views.WishlistToggleAPIView.as_view(),
        name="api_wishlist_toggle",
    ),
    path(
        "wishlist/<int:product_id>/",
        views.WishlistDeleteAPIView.as_view(),
        name="api_wishlist_delete",
    ),
    path("checkout/", views.CheckoutAPIView.as_view(), name="api_checkout"),
    path("orders/", views.OrderListAPIView.as_view(), name="api_orders"),
    path("orders/<int:pk>/", views.OrderDetailAPIView.as_view(), name="api_order_detail"),
    path("contact/", views.ContactAPIView.as_view(), name="api_contact"),
]
