import { Link } from "@tanstack/react-router";
import NomineeOption from "@/components/vote/NomineeOption";
import useIsNominee from "@/hooks/useIsNominee";
import { MIN_NOMINEES } from "@/lib/nominees";

export default function VotingCard({ category, selectedId, onVote, pending, votingOpen }) {
  const ready = category.nominees.length >= MIN_NOMINEES;
  const isNominee = useIsNominee(category);

  // A closed ballot is announced on every card, whatever else applies to it.
  const status = () => {
    if (pending) return "Guardando…";
    if (!votingOpen) {
      if (isNominee) return "Votación cerrada · estás nominado aquí";
      return selectedId ? "Votación cerrada · tu voto quedó registrado" : "Votación cerrada";
    }
    if (isNominee) return "Estás nominado aquí: no puedes votar";
    if (selectedId) return <span className="text-crimson">Voto registrado</span>;
    return ready ? "Marca a tu favorito" : "Faltan nominados para poder votar";
  };

  return (
    <article className="frame-ivory relative bg-ivory p-7 text-ivory-foreground sm:p-8">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ivory-foreground/30 text-lg [filter:grayscale(1)_sepia(0.6)_contrast(1.1)]"
          >
            {category.emoji}
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-2xl leading-tight">{category.title}</h3>
            {category.description && (
              <p className="mt-1 text-[15px] leading-snug text-ivory-foreground/65">{category.description}</p>
            )}
          </div>
        </div>
        <Link
          to="/categories/$categoryId"
          params={{ categoryId: category.id }}
          className="shrink-0 pt-1 text-sm text-ivory-foreground/60 underline-offset-4 transition-colors hover:text-crimson hover:underline"
        >
          Ver detalle
        </Link>
      </div>

      <div className="mt-5 border-t border-ivory-foreground/25">
        {category.nominees.map((nominee) => (
          <NomineeOption
            key={nominee.id}
            nominee={nominee}
            selected={!isNominee && selectedId === nominee.id}
            pending={pending}
            disabled={!votingOpen || isNominee || !ready}
            onSelect={() => onVote(category.id, nominee.id)}
          />
        ))}
        {category.nominees.length === 0 && (
          <p className="px-3 py-6 text-center text-[15px] text-ivory-foreground/60">
            Aún no hay nominados en esta categoría.
          </p>
        )}
      </div>

      <p className="mt-4 min-h-[1.5rem] font-display text-base italic text-ivory-foreground/70" aria-live="polite">
        {status()}
      </p>
    </article>
  );
}
