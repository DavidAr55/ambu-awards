import { Link } from "@tanstack/react-router";
import Ornament from "@/components/site/Ornament";

const LINKS = [
  { to: "/categories", label: "Categorías" },
  { to: "/nominees", label: "Nominados" },
  { to: "/ceremony", label: "La ceremonia" },
];

export default function SiteFooter() {
  return (
    <footer className="relative mt-8 border-t border-primary/30">
      <div aria-hidden="true" className="absolute inset-x-0 top-[4px] h-px bg-primary/15" />
      <div className="mx-auto max-w-6xl px-6 py-14 text-center">
        <Ornament />
        <p className="mt-6 font-display text-3xl leading-none text-foreground">Los Felix Awords 2026</p>
        <p className="mt-3 font-display text-base italic text-muted-foreground">Hecho por y para las PUTAs (Partido de Unión de Trabajadores de la AMBU)</p>
        <nav aria-label="Pie de página" className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-[15px]">
          {LINKS.map((item) => (
            <Link key={item.to} to={item.to} className="text-muted-foreground transition-colors hover:text-primary">
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
