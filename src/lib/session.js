// The session is the Laravel Sanctum token. A static site has no server to hold it in an
// httpOnly cookie, so it lives in localStorage.
const TOKEN_KEY = "api_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const storeToken = (token) => localStorage.setItem(TOKEN_KEY, token);

export const clearToken = () => localStorage.removeItem(TOKEN_KEY);
