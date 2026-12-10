import { clearToken, getToken } from "@/lib/session";

// HTTP client for the Laravel API. In development "/api" is proxied by Vite (see vite.config.js).
export const API_URL = (import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "https://awards.dpdns.org/api" : "/api")).replace(/\/$/, "");

const FALLBACK_MESSAGES = {
  401: "Tu sesión expiró, vuelve a entrar",
  403: "Solo para administradores",
  429: "Demasiados intentos, espera un minuto",
  404: "Ese registro ya no existe",
};

export class ApiError extends Error {
  constructor(status, message, errors = {}) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

function fail(status, message, errors) {
  throw new ApiError(status, message, errors);
}

export async function api(path, { method = "GET", body } = {}) {
  const token = getToken();
  const headers = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    fail(503, "No se pudo conectar con la API");
  }

  const data = await response.json().catch(() => null);
  if (response.ok) return data;

  // A revoked or unknown token: forget it so the visitor can sign in again.
  if (response.status === 401 && token) clearToken();

  // Validation messages are meant for the visitor; other errors are not.
  const message =
    response.status === 422 ? data?.message : FALLBACK_MESSAGES[response.status] || "Algo salió mal en el servidor";
  fail(response.status, message || "Datos no válidos", data?.errors);
}
