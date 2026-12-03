import { createFileRoute } from "@tanstack/react-router";
import { getBoard } from "@/lib/server-fns";
import Hero from "@/components/home/Hero";
import Marquee from "@/components/home/Marquee";
import CategoriesPreview from "@/components/home/CategoriesPreview";
import HowItWorks from "@/components/home/HowItWorks";
import ClosingBand from "@/components/home/ClosingBand";

function galaDate(value) {
  if (!value) return "Por anunciar";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Por anunciar";
  return date
    .toLocaleDateString("es-MX", { day: "2-digit", month: "short", timeZone: "America/Mexico_City" })
    .replace(".", "");
}

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "Los Felix Awords 2026 — La Gala de las PUTAs" },
      {
        name: "description",
        content:
          "La premiación anual de las PUTAs (Partido de Unión de Trabajadores de la AMBU): categorías absurdas, de dos a cuatro nominados por categoría y sobres sellados hasta la noche de la gala.",
      },
    ],
  }),
  loader: () => getBoard(),
  component: HomePage,
});

function HomePage() {
  const { ceremony, categories, nomineeCount } = Route.useLoaderData();

  return (
    <>
      <Hero
        eventDate={ceremony?.event_date}
        tagline={ceremony?.tagline}
        stats={[
          { value: String(categories.length), label: "Categorías" },
          { value: String(nomineeCount), label: "Nominados" },
          { value: galaDate(ceremony?.event_date), label: "La gala" },
        ]}
      />
      <Marquee items={categories.map((category) => category.title)} />
      <CategoriesPreview categories={categories.slice(0, 4)} />
      <HowItWorks />
      <ClosingBand />
    </>
  );
}