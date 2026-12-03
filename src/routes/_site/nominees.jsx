import { createFileRoute, Link } from "@tanstack/react-router";
import { getBoard } from "@/lib/server-fns";
import PageHeader from "@/components/site/PageHeader";
import NomineeTile from "@/components/nominee/NomineeTile";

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

  return (
    <>
      <PageHeader
        kicker="La clase del año"
        title="Nominados"
        subtitle={`${nomineeCount} nombres compitiendo por el honor más dudoso de las PUTAs.`}
      />

      <div className="mx-auto max-w-5xl space-y-14 px-6 py-14 md:py-16">
        {categories.map((category) => (
          <section key={category.id}>
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-primary/25 pb-4">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-primary/40 text-lg [filter:grayscale(1)_sepia(0.7)_saturate(2)]"
                >
                  {category.emoji}
                </span>
                <h2 className="font-display text-3xl text-foreground">{category.title}</h2>
              </div>
              <Link
                to="/categories/$categoryId"
                params={{ categoryId: category.id }}
                className="text-[15px] text-muted-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
              >
                Votar en esta categoría
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
              {category.nominees.map((nominee) => (
                <NomineeTile key={nominee.id} nominee={nominee} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}