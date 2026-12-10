import { createFileRoute } from "@tanstack/react-router";
import { getResults } from "@/lib/api-fns";
import PageHeader from "@/components/site/PageHeader";
import SealedState from "@/components/ceremony/SealedState";
import CeremonyStage from "@/components/ceremony/CeremonyStage";

export const Route = createFileRoute("/_site/ceremony")({
  head: () => ({
    meta: [
      { title: "La Ceremonia — Los Felix Awords 2026" },
      { name: "description", content: "La noche en que se abren los sobres y se conocen los ganadores." },
    ],
  }),
  loader: () => getResults(),
  component: CeremonyPage,
});

function CeremonyPage() {
  const results = Route.useLoaderData();

  return (
    <>
      <PageHeader
        kicker="La noche de la verdad"
        title={results.title}
        subtitle={
          results.locked
            ? "Los resultados están bajo llave hasta que llegue la gala."
            : "Cada categoría es un sobre sellado. Ábrelos uno por uno y descubre a quién eligieron las PUTAs."
        }
      />

      {results.locked ? (
        <SealedState
          eventDate={results.eventDate}
          totalVotes={results.totalVotes}
          voters={results.voters}
        />
      ) : (
        // The light around each envelope spills past the column; the page only clips it at the screen edge.
        <div className="overflow-x-clip">
          <div className="mx-auto max-w-5xl px-6 py-14 md:py-16">
            {results.isAdmin && !results.revealed && results.mode !== "live" && (
              <p className="mb-8 border border-primary/30 bg-primary/5 px-4 py-3 text-center font-display text-lg italic text-primary">
                Vista de organización: las demás personas todavía no ven estos resultados.
              </p>
            )}
            <CeremonyStage categories={results.categories} isAdmin={results.isAdmin} />
          </div>
        </div>
      )}
    </>
  );
}