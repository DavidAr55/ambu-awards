import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";

// The session is the Laravel Sanctum token, kept in an httpOnly cookie.
const TOKEN_COOKIE = "api_token";

export const getToken = () => getCookie(TOKEN_COOKIE) || null;

export function storeToken(token) {
  setCookie(TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: import.meta.env.PROD,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function clearToken() {
  deleteCookie(TOKEN_COOKIE, { path: "/" });
}
