import { apiRequest } from "./api";

export function fetchWishlist() {
  return apiRequest("/api/wishlist/");
}

export function toggleWishlist(productId) {
  return apiRequest("/api/wishlist/toggle/", {
    method: "POST",
    body: { product_id: productId },
  });
}
