import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import Ornament from "@/components/site/Ornament";

export default function ClosingBand() {
  return (
    <section>
      <div className="mx-auto max-w-3xl px-6 py-24 text-center md:py-32">
        <Ornament />
        <h2 className="mt-8 font-display text-4xl leading-tight text-foreground md:text-6xl">
          El sobre ya está sellado
        </h2>
        <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
          Nadie verá los resultados hasta la noche de la presentación. Ni tú. Ni el más flojo.
        </p>
        <Button asChild size="lg" className="mt-9">
          <Link to="/categories">Emitir mi voto</Link>
        </Button>
      </div>
    </section>
  );
}
