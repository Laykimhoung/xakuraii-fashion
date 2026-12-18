import { apiRequest } from "./api";

export function fetchCart() {
  return apiRequest("/api/cart/");
}

export function addCartItem({ product_id, variant_id, quantity = 1 }) {
  return apiRequest("/api/cart/items/", {
    method: "POST",
    body: { product_id, variant_id, quantity },
  });
}

export function bulkAddCartItems(items) {
  return apiRequest("/api/cart/items/bulk/", {
    method: "POST",
    body: { items },
  });
}

export function updateCartItem(lineId, quantity) {
  return apiRequest(`/api/cart/items/${lineId}/`, {
    method: "PATCH",
    body: { quantity },
  });
}

export function removeCartItem(lineId) {
  return apiRequest(`/api/cart/items/${lineId}/`, {
    method: "DELETE",
  });
}

export function clearCart() {
  return apiRequest("/api/cart/", {
    method: "DELETE",
  });
}
