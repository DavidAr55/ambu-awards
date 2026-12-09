import { createFileRoute, useParams } from "@tanstack/react-router";
import { getBoard } from "@/lib/api-fns";
import Ballot from "@/components/vote/Ballot";

// Holds the board for every category, so moving between them neither reloads nor loses your votes.
export const Route = createFileRoute("/_site/categories")({
  loader: () => getBoard(),
  component: CategoriesPage,
});

function CategoriesPage() {
  const { categories, ceremony } = Route.useLoaderData();
  const { categoryId } = useParams({ strict: false });

  return <Ballot categories={categories} votingOpen={ceremony?.voting_open !== false} categoryId={categoryId} />;
}
