import { authClient } from "./auth-client";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_SERVER_URL ||
  "http://localhost:8000"
).replace(/\/$/, "");

// Short-lived in-memory JWT cache (never stored in localStorage/sessionStorage).
let cachedToken = null;
let cachedTokenExpMs = 0;

function decodeJwtExpMs(token) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return 0;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const payload = JSON.parse(atob(padded));
    return typeof payload.exp === "number" ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

export function clearCachedToken() {
  cachedToken = null;
  cachedTokenExpMs = 0;
}

export async function getAuthToken({ forceRefresh = false } = {}) {
  const now = Date.now();
  // Reuse token while it still has >30s left before expiry
  if (!forceRefresh && cachedToken && cachedTokenExpMs - now > 30_000) {
    return cachedToken;
  }

  const res = await authClient.token();
  if (res?.error || !res?.data?.token) {
    clearCachedToken();
    const message =
      res?.error?.message || "Your session has expired. Please sign in again.";
    const err = new Error(message);
    err.status = res?.error?.status || 401;
    throw err;
  }

  cachedToken = res.data.token;
  cachedTokenExpMs = decodeJwtExpMs(cachedToken) || now + 10 * 60 * 1000;
  return cachedToken;
}

async function parseApiResponse(response) {
  const contentType = response.headers.get("content-type") || "";
  let body = null;

  if (contentType.includes("application/json")) {
    body = await response.json().catch(() => null);
  } else {
    const text = await response.text().catch(() => "");
    body = text ? { success: response.ok, message: text } : null;
  }

  if (!response.ok || body?.success === false) {
    const err = new Error(
      body?.message || `Request failed with status ${response.status}`
    );
    err.status = response.status;
    err.code = body?.code;
    err.data = body?.data;
    throw err;
  }

  return body;
}

/**
 * Centralized request helper for Express backend APIs.
 * - Attaches Better Auth JWT Bearer token when `auth` is true (default).
 * - Automatically refreshes the JWT once if Express returns 401.
 */
export async function apiRequest(
  path,
  {
    method = "GET",
    body,
    headers = {},
    auth = true,
    signal,
    _retried = false,
  } = {}
) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;
  const requestHeaders = { ...headers };

  if (auth) {
    const token = await getAuthToken({ forceRefresh: _retried });
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;
  if (body !== undefined && !isFormData && !requestHeaders["Content-Type"]) {
    requestHeaders["Content-Type"] = "application/json";
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
      signal,
      cache: "no-store",
    });
  } catch (networkError) {
    if (networkError?.name === "AbortError") {
      throw networkError;
    }
    const err = new Error(
      "Unable to reach the PizzaHub backend server. Please ensure it is running on " +
        API_BASE_URL
    );
    err.status = 0;
    err.code = "NETWORK_ERROR";
    throw err;
  }

  if (response.status === 401 && auth && !_retried) {
    clearCachedToken();
    return apiRequest(path, {
      method,
      body,
      headers,
      auth,
      signal,
      _retried: true,
    });
  }

  return parseApiResponse(response);
}

export const apiGet = (path, opts = {}) =>
  apiRequest(path, { ...opts, method: "GET" });

export const apiPost = (path, body, opts = {}) =>
  apiRequest(path, { ...opts, method: "POST", body });

export const apiPatch = (path, body, opts = {}) =>
  apiRequest(path, { ...opts, method: "PATCH", body });

export const apiDelete = (path, opts = {}) =>
  apiRequest(path, { ...opts, method: "DELETE" });

export const apiUpload = (path, file, { auth = true, fieldName = "image" } = {}) => {
  const formData = new FormData();
  formData.append(fieldName, file);
  return apiRequest(path, { method: "POST", body: formData, auth });
};

export async function getCurrentUserFromApi() {
  const res = await apiGet("/api/users/me");
  return res?.data?.user || res?.data || null;
}
