import { createFileRoute } from "@tanstack/react-router";
import { getBoard } from "@/lib/server-fns";
import PageHeader from "@/components/site/PageHeader";
import CeremonySettings from "@/components/admin/CeremonySettings";
import CategoryDialog from "@/components/admin/CategoryDialog";
import CategoryRow from "@/components/admin/CategoryRow";
import ResetVotes from "@/components/admin/ResetVotes";

export const Route = createFileRoute("/_authed/admin")({
  head: () => ({ meta: [{ title: "Organización — Los Felix Awords 2026" }] }),
  loader: () => getBoard(),
  component: AdminPage,
});

function AdminPage() {
  const { user } = Route.useRouteContext();
  const { ceremony, categories } = Route.useLoaderData();

  if (user?.role !== "admin") {
    return (
      <div className="mx-auto max-w-md px-6 py-28 text-center">
        <h1 className="font-display text-3xl text-foreground">Solo para la organización</h1>
        <p className="mt-3 text-base text-muted-foreground">
          Esta sección la maneja quien creó la gala. Pídele que te haga administrador.
        </p>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        kicker="Detrás del escenario"
        title="Organización"
        subtitle="Categorías, nominados, fecha de la gala y el momento de abrir los sobres."
      />

      <div className="mx-auto max-w-4xl space-y-10 px-6 py-14 md:py-16">
        <CeremonySettings ceremony={ceremony} />

        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-foreground">Categorías y nominados</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                De dos a cuatro nominados por categoría. Toca una categoría para ver su lista.
              </p>
            </div>
            <CategoryDialog nextOrder={categories.length} />
          </div>

          <div className="mt-5 space-y-3">
            {categories.map((category) => (
              <CategoryRow key={category.id} category={category} />
            ))}
            {categories.length === 0 && (
              <p className="rounded-sm border border-dashed border-border/70 px-4 py-8 text-center text-sm text-muted-foreground">
                Aún no hay categorías. Crea la primera para arrancar la gala.
              </p>
            )}
          </div>
        </section>

        <ResetVotes />
      </div>
    </>
  );
}