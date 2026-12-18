import { apiRequest } from "./api";

export function fetchAddresses() {
  return apiRequest("/api/addresses/");
}

export function createAddress(payload) {
  return apiRequest("/api/addresses/", {
    method: "POST",
    body: payload,
  });
}

export function deleteAddress(id) {
  return apiRequest(`/api/addresses/${id}/`, {
    method: "DELETE",
  });
}
