import { createFileRoute } from "@tanstack/react-router";
import { getBoard, getVoters } from "@/lib/api-fns";
import PageHeader from "@/components/site/PageHeader";
import CeremonySettings from "@/components/admin/CeremonySettings";
import CategoryDialog from "@/components/admin/CategoryDialog";
import CategoryList from "@/components/admin/CategoryList";
import ResetVotes from "@/components/admin/ResetVotes";
import VoterStatus from "@/components/admin/VoterStatus";

export const Route = createFileRoute("/_authed/admin")({
  head: () => ({ meta: [{ title: "Organización — Los Felix Awords 2026" }] }),
  loader: async ({ context }) => {
    const isAdmin = context.user?.role === "admin";
    const [board, voters] = await Promise.all([getBoard(), isAdmin ? getVoters() : null]);
    return { ...board, voters: voters?.voters ?? [] };
  },
  component: AdminPage,
});

function AdminPage() {
  const { user } = Route.useRouteContext();
  const { ceremony, categories, voters } = Route.useLoaderData();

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

  const nextOrder = Math.max(-1, ...categories.map((category, index) => category.order ?? index)) + 1;

  return (
    <>
      <PageHeader
        kicker="Detrás del escenario"
        title="Organización"
        subtitle="Categorías, nominados, fecha de la gala y el momento de abrir los sobres."
      />

      <div className="mx-auto max-w-4xl space-y-10 px-6 py-14 md:py-16">
        <CeremonySettings ceremony={ceremony} />

        <VoterStatus voters={voters} />

        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-foreground">Categorías y nominados</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Al menos dos nominados por categoría. Toca una categoría para ver su lista y arrástrala para cambiar su lugar.
              </p>
            </div>
            <CategoryDialog order={nextOrder} />
          </div>

          <CategoryList categories={categories} />
        </section>

        <ResetVotes />
      </div>
    </>
  );
}