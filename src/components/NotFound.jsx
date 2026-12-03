import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function NotFound({ children }) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-24 text-center">
      <p className="text-6xl font-semibold tracking-tight">404</p>
      <p className="text-muted-foreground">{children ?? "La página que buscas no existe."}</p>
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => window.history.back()}>
          Regresar
        </Button>
        <Button asChild>
          <Link to="/">Ir al inicio</Link>
        </Button>
      </div>
    </div>
  );
}
