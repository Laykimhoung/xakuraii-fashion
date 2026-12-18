import { apiRequest } from "./api";

export function fetchProducts(params = {}) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "" && val !== "all") {
      sp.set(key, String(val));
    }
  });
  const qs = sp.toString();
  return apiRequest(`/api/products/${qs ? `?${qs}` : ""}`);
}

export function fetchProductBySlug(slug) {
  return apiRequest(`/api/products/${encodeURIComponent(slug)}/`);
}

export function fetchCollections() {
  return apiRequest("/api/collections/");
}
