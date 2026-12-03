import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { getBoard } from "@/lib/server-fns";
import useMyVotes from "@/hooks/useMyVotes";
import useCastVote from "@/hooks/useCastVote";
import useIsNominee from "@/hooks/useIsNominee";
import Ornament from "@/components/site/Ornament";
import NomineeSpotlight from "@/components/vote/NomineeSpotlight";
import AddNomineesDialog from "@/components/admin/AddNomineesDialog";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";
import { MAX_NOMINEES, MIN_NOMINEES } from "@/lib/nominees";

export const Route = createFileRoute("/_site/categories/$categoryId")({
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.category?.title ?? "Categoría"} — Los Felix Awords 2026` }],
  }),
  loader: async ({ params }) => {
    const board = await getBoard();
    const category = board.categories.find((item) => item.id === params.categoryId);
    return { board, category: category ?? null };
  },
  component: CategoryDetailPage,
});

function CategoryDetailPage() {
  const { board, category } = Route.useLoaderData();
  const { votes, setVotes } = useMyVotes();
  const isNominee = useIsNominee(category);
  const { user } = useAuth();
  const { cast, pendingCategory } = useCastVote((categoryId, nomineeId) =>
    setVotes((previous) => ({ ...previous, [categoryId]: nomineeId })),
  );

  if (!category) {
    return (
      <div className="mx-auto max-w-md px-6 py-28 text-center">
        <h1 className="font-display text-3xl">Categoría no encontrada</h1>
        <Link to="/categories" className="mt-6 inline-block text-primary underline-offset-4 hover:underline">
          Volver a la boleta
        </Link>
      </div>
    );
  }

  const votingOpen = board.ceremony?.voting_open !== false;
  const count = category.nominees.length;
  const ready = count >= MIN_NOMINEES;

  return (
    <>
      <section className="border-b border-primary/25">
        <div className="mx-auto max-w-4xl px-6 py-14 text-center md:py-20">
          <Link
            to="/categories"
            className="inline-flex items-center gap-2 text-[15px] text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" /> Volver a la boleta
          </Link>
          <div
            aria-hidden="true"
            className="mx-auto mt-6 flex h-16 w-16 items-center justify-center rounded-full border border-primary/40 text-3xl [filter:grayscale(1)_sepia(0.7)_saturate(2)]"
          >
            {category.emoji}
          </div>
          <h1 className="mt-4 font-display text-5xl leading-[1.05] text-foreground md:text-7xl">
            {category.title}
          </h1>
          <Ornament className="mt-6" />
          {category.description && (
            <p className="mx-auto mt-5 max-w-xl text-balance text-base leading-relaxed text-muted-foreground">
              {category.description}
            </p>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-6 py-14 md:py-16">
        {isNominee && (
          <p className="mb-8 border border-primary/30 bg-primary/5 px-4 py-3 text-center font-display text-lg italic text-primary">
            Estás nominado en esta categoría, así que aquí no puedes votar.{!votingOpen && " La votación está cerrada."}
          </p>
        )}
        <div
          className={cn(
            "mx-auto grid gap-5 sm:grid-cols-2",
            count <= 2 && "max-w-xl",
            count === 3 && "max-w-3xl lg:grid-cols-3",
            count >= 4 && "lg:grid-cols-4",
          )}
        >
          {category.nominees.map((nominee) => (
            <NomineeSpotlight
              key={nominee.id}
              nominee={nominee}
              selected={!isNominee && votes[category.id] === nominee.id}
              pending={pendingCategory === category.id}
              votingOpen={votingOpen}
              ready={ready}
              isNominee={isNominee}
              onVote={() => cast(category.id, nominee.id)}
            />
          ))}
        </div>

        {count < MAX_NOMINEES && (!ready || user?.role === "admin") && (
          <div className="mt-12 flex flex-col items-center gap-4 border-t border-primary/25 pt-10 text-center">
            {!ready && (
              <p className="font-display text-lg italic text-muted-foreground">
                Faltan nominados: se necesitan al menos {MIN_NOMINEES} para votar
              </p>
            )}
            {user?.role === "admin" && (
              <AddNomineesDialog
                // Keyed so the selection never carries over to another category.
                key={category.id}
                category={category}
                trigger={<Button variant="outline">Nominar a alguien</Button>}
              />
            )}
          </div>
        )}
      </div>
    </>
  );
}