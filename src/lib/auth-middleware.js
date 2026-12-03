import { createMiddleware } from "@tanstack/react-start";
import { setResponseStatus } from "@tanstack/react-start/server";
import { getSessionUser } from "@/lib/session.server";

// Adds `context.user` (or null) to a server function.
export const optionalUser = createMiddleware({ type: "function" }).server(({ next }) =>
  next({ context: { user: getSessionUser() } }),
);

// Rejects anonymous callers and sets `context.user`.
export const requireUser = createMiddleware({ type: "function" }).server(({ next }) => {
  const user = getSessionUser();
  if (!user) {
    setResponseStatus(401);
    throw Object.assign(new Error("Unauthorized"), { status: 401 });
  }
  return next({ context: { user } });
});

// Rejects everyone who is not an admin.
export const requireAdmin = createMiddleware({ type: "function" }).server(({ next }) => {
  const user = getSessionUser();
  if (user?.role !== "admin") {
    setResponseStatus(403);
    throw Object.assign(new Error("Admins only"), { status: 403 });
  }
  return next({ context: { user } });
});
