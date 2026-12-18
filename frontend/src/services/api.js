const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

let csrfTokenCache = null;
let csrfPromise = null;

class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

function getCookie(name) {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=")[1]) : null;
}

export async function ensureCsrfToken(force = false) {
  if (!force) {
    const cookieToken = getCookie("csrftoken");
    if (cookieToken) {
      csrfTokenCache = cookieToken;
      return cookieToken;
    }
    if (csrfTokenCache) return csrfTokenCache;
  }
  if (!csrfPromise || force) {
    csrfPromise = fetch(`${API_BASE}/api/csrf/`, {
      method: "GET",
      credentials: "include",
    })
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        csrfTokenCache = json.csrfToken || getCookie("csrftoken") || "";
        return csrfTokenCache;
      })
      .finally(() => {
        csrfPromise = null;
      });
  }
  return csrfPromise;
}

function extractErrorMessage(data, fallback) {
  if (!data) return fallback;
  if (typeof data.detail === "string") return data.detail;
  if (typeof data === "object") {
    for (const key of Object.keys(data)) {
      const val = data[key];
      if (Array.isArray(val) && val.length > 0) return String(val[0]);
      if (typeof val === "string") return val;
    }
  }
  return fallback;
}

export async function apiRequest(path, options = {}, retriedCsrf = false) {
  const method = (options.method || "GET").toUpperCase();
  const isUnsafe = !["GET", "HEAD", "OPTIONS", "TRACE"].includes(method);

  const headers = new Headers(options.headers || {});
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (isUnsafe) {
    const token = await ensureCsrfToken(retriedCsrf);
    if (token) headers.set("X-CSRFToken", token);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    method,
    headers,
    credentials: "include",
    body:
      options.body && typeof options.body === "object" && !(options.body instanceof FormData)
        ? JSON.stringify(options.body)
        : options.body,
  });

  if (response.status === 403 && isUnsafe && !retriedCsrf) {
    return apiRequest(path, options, true);
  }

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(
      extractErrorMessage(data, `Request failed (${response.status})`),
      response.status,
      data
    );
  }
  return data;
}
