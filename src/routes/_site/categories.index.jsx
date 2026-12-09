import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_site/categories/")({
  head: () => ({
    meta: [
      { title: "Categorías — Los Felix Awords 2026" },
      { name: "description", content: "La boleta completa: elige a tu favorito en cada categoría." },
    ],
  }),
});
