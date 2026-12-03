import { Link, rootRouteId, useMatch, useRouter } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function DefaultCatchBoundary({ error }) {
  const router = useRouter();
  const isRoot = useMatch({ strict: false, select: (state) => state.id === rootRouteId });

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 py-24">
      <p className="text-2xl font-semibold">Algo salió mal</p>
      <p className="text-center text-muted-foreground">{error?.message}</p>
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => router.invalidate()}>
          Reintentar
        </Button>
        <Button asChild>{isRoot ? <Link to="/">Inicio</Link> : <Link to="/" onClick={(e) => { e.preventDefault(); window.history.back(); }}>Regresar</Link>}</Button>
      </div>
    </div>
  );
}
