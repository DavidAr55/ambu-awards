import { createFileRoute } from "@tanstack/react-router";
import { getBoard } from "@/lib/server-fns";
import PageHeader from "@/components/site/PageHeader";
import VotingBoard from "@/components/vote/VotingBoard";

export const Route = createFileRoute("/_site/categories/")({
  head: () => ({
    meta: [
      { title: "Categorías — Los Felix Awords 2026" },
      { name: "description", content: "La boleta completa: elige a tu favorito en cada categoría." },
    ],
  }),
  loader: () => getBoard(),
  component: CategoriesPage,
});

function CategoriesPage() {
  const { categories, ceremony } = Route.useLoaderData();
  const votingOpen = ceremony?.voting_open !== false;

  return (
    <>
      <PageHeader
        kicker="La boleta"
        title="Categorías"
        subtitle="De dos a cuatro nominados por categoría, un voto por persona. Puedes cambiar tu elección cuantas veces quieras hasta que se abran los sobres."
      />
      <VotingBoard categories={categories} votingOpen={votingOpen} />
    </>
  );
}