import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";
import { db, toPublicUser } from "@/lib/db.server";

const SESSION_COOKIE = "session";

export function startSession(userId) {
  const token = crypto.randomUUID();
  db.sessions.set(token, userId);
  setCookie(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
}

export function endSession() {
  const token = getCookie(SESSION_COOKIE);
  if (token) db.sessions.delete(token);
  deleteCookie(SESSION_COOKIE, { path: "/" });
}

export function getSessionUser() {
  const token = getCookie(SESSION_COOKIE);
  const userId = token ? db.sessions.get(token) : null;
  const user = userId ? db.users.find((item) => item.id === userId) : null;
  return user ? toPublicUser(user) : null;
}
