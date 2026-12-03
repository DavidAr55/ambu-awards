import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";

const NAV = [
  { to: "/", label: "Inicio" },
  { to: "/categories", label: "Categorías" },
  { to: "/nominees", label: "Nominados" },
  { to: "/ceremony", label: "La Ceremonia" },
];

export default function SiteHeader() {
  const { user, isLoadingAuth, logout, navigateToLogin } = useAuth();
  const [open, setOpen] = useState(false);
  const links = user?.role === "admin" ? [...NAV, { to: "/admin", label: "Organización" }] : NAV;

  return (
    <header className="sticky top-0 z-40 border-b border-primary/30 bg-background/90 backdrop-blur-xl">
      <div aria-hidden="true" className="absolute inset-x-0 -bottom-[5px] h-px bg-primary/15" />
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 md:h-20 md:px-8">
        <Link to="/" className="group flex items-center gap-3" aria-label="Los Felix Awords 2026, inicio">
          <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-primary transition-transform group-hover:rotate-[135deg]" />
          <span className="whitespace-nowrap font-display text-lg leading-none tracking-[0.01em] text-foreground sm:text-2xl">Los Felix Awords 2026</span>
          <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-primary transition-transform group-hover:rotate-[135deg]" />
        </Link>

        <nav className="hidden items-center gap-9 md:flex">
          {links.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="border-b border-transparent pb-1 text-[15px] tracking-[0.02em] text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "border-primary text-foreground" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {isLoadingAuth ? (
            <span className="h-8 w-16 animate-pulse rounded-full bg-muted" />
          ) : user ? (
            <div className="hidden items-center gap-3 md:flex">
              <span className="max-w-[9rem] truncate text-xs text-muted-foreground">
                {user.full_name?.split(" ")[0]}
              </span>
              <Button variant="ghost" size="sm" onClick={() => logout()}>
                Salir
              </Button>
            </div>
          ) : (
            <Button size="sm" onClick={() => navigateToLogin()} className="hidden md:inline-flex">
              Entrar
            </Button>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Abrir menú">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 border-border/70 bg-background">
              <SheetTitle className="font-display text-2xl font-normal text-primary">Los Felix Awords 2026</SheetTitle>
              <nav className="mt-10 flex flex-col gap-6">
                {links.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="font-display text-2xl text-foreground/90"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-10 border-t border-border/60 pt-6">
                {user ? (
                  <Button variant="outline" className="w-full" onClick={() => logout()}>
                    Salir
                  </Button>
                ) : (
                  <Button className="w-full" onClick={() => navigateToLogin()}>
                    Entrar
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}