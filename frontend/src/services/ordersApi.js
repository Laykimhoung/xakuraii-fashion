import { apiRequest } from "./api";

export function submitCheckout(payload) {
  return apiRequest("/api/checkout/", {
    method: "POST",
    body: payload,
  });
}

export function fetchOrders() {
  return apiRequest("/api/orders/");
}

export function fetchOrderById(id) {
  return apiRequest(`/api/orders/${id}/`);
}
