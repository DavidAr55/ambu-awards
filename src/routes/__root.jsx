import { HeadContent, Outlet, createRootRoute } from "@tanstack/react-router";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { NotFound } from "@/components/NotFound";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/lib/AuthContext";

export const Route = createRootRoute({
  // Per-page <title>/meta come from each route's head(); index.html holds the shared tags.
  head: () => ({ meta: [{ title: "Los Felix Awords 2026 — La Gala de las PUTAs" }] }),
  errorComponent: DefaultCatchBoundary,
  notFoundComponent: () => <NotFound />,
  component: RootComponent,
});

function RootComponent() {
  return (
    <AuthProvider>
      <HeadContent />
      <Outlet />
      <Toaster />
    </AuthProvider>
  );
}
