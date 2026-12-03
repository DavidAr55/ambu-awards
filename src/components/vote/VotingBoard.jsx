import useMyVotes from "@/hooks/useMyVotes";
import useCastVote from "@/hooks/useCastVote";
import VotingCard from "@/components/vote/VotingCard";

export default function VotingBoard({ categories = [], votingOpen = true }) {
  const { votes, setVotes } = useMyVotes();
  const { cast, pendingCategory } = useCastVote((categoryId, nomineeId) =>
    setVotes((previous) => ({ ...previous, [categoryId]: nomineeId })),
  );

  if (categories.length === 0) {
    return (
      <div className="mx-auto max-w-md rounded-sm border border-dashed border-border/70 px-6 py-14 text-center">
        <p className="font-display text-xl text-foreground">Todavía no hay categorías</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Cuando la organización arme la boleta, aparecerán aquí.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-5 px-6 py-14 md:grid-cols-2 md:py-16">
      {!votingOpen && (
        <p role="status" className="border border-primary/30 bg-primary/5 px-4 py-3 text-center font-display text-lg italic text-primary md:col-span-2">
          La votación está cerrada: por ahora no se pueden emitir ni cambiar votos.
        </p>
      )}
      {categories.map((category) => (
        <VotingCard
          key={category.id}
          category={category}
          selectedId={votes[category.id]}
          pending={pendingCategory === category.id}
          votingOpen={votingOpen}
          onVote={cast}
        />
      ))}
    </div>
  );
}