import { createFileRoute } from "@tanstack/react-router";
import { MotionConfig } from "framer-motion";
import { getBoard } from "@/lib/api-fns";
import PageHeader from "@/components/site/PageHeader";
import CategoryStage from "@/components/nominee/CategoryStage";

export const Route = createFileRoute("/_site/nominees")({
  head: () => ({
    meta: [
      { title: "Nominados — Los Felix Awords 2026" },
      { name: "description", content: "Todos los nominados de esta edición, categoría por categoría." },
    ],
  }),
  loader: () => getBoard(),
  component: NomineesPage,
});

function NomineesPage() {
  const { categories, nomineeCount } = Route.useLoaderData();

  const jumpTo = (id) => document.getElementById(`categoria-${id}`)?.scrollIntoView();

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="searchlight left-[12%]" />
        <div aria-hidden="true" className="searchlight searchlight-right right-[12%]" />
        <PageHeader
          kicker="La clase del año"
          title="Nominados"
          subtitle={`${nomineeCount} nombres compitiendo por el honor más dudoso de las PUTAs.`}
        />
      </div>

      {categories.length > 1 && (
        <nav aria-label="Ir a una categoría" className="mx-auto flex max-w-5xl flex-wrap justify-center gap-2 px-6 pt-8">
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => jumpTo(category.id)}
              className="rounded-full border border-primary/30 px-4 py-1.5 text-sm text-muted-foreground transition hover:-translate-y-1 hover:border-primary hover:text-primary"
            >
              <span aria-hidden="true" className="mr-1.5">{category.emoji}</span>
              {category.title}
            </button>
          ))}
        </nav>
      )}

      <div className="mx-auto max-w-6xl space-y-24 overflow-x-clip px-4 py-16 sm:px-6 md:space-y-32 md:py-24">
        {categories.map((category) => (
          <CategoryStage key={category.id} category={category} />
        ))}
      </div>
    </MotionConfig>
  );
}
