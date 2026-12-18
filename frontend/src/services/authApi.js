import { apiRequest } from "./api";

export function fetchMe() {
  return apiRequest("/api/auth/me/");
}

export function registerUser(payload) {
  return apiRequest("/api/auth/register/", {
    method: "POST",
    body: payload,
  });
}

export function loginUser(payload) {
  return apiRequest("/api/auth/login/", {
    method: "POST",
    body: payload,
  });
}

export function logoutUser() {
  return apiRequest("/api/auth/logout/", {
    method: "POST",
  });
}

export function updateProfile(payload) {
  return apiRequest("/api/auth/profile/", {
    method: "PATCH",
    body: payload,
  });
}

export function changePassword(payload) {
  return apiRequest("/api/auth/change-password/", {
    method: "POST",
    body: payload,
  });
}
