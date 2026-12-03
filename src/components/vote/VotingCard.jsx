import { Link } from "@tanstack/react-router";
import NomineeOption from "@/components/vote/NomineeOption";
import useIsNominee from "@/hooks/useIsNominee";

export default function VotingCard({ category, selectedId, onVote, pending, votingOpen }) {
  const missing = 4 - (category.nominees?.length || 0);
  const isNominee = useIsNominee(category);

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
            disabled={!votingOpen || isNominee}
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
        {pending ? (
          "Guardando…"
        ) : isNominee ? (
          "Estás nominado aquí: no puedes votar"
        ) : selectedId ? (
          <span className="text-crimson">Voto registrado</span>
        ) : votingOpen ? (
          missing > 0 ? (
            `Faltan ${missing} nominado${missing === 1 ? "" : "s"}`
          ) : (
            "Marca a tu favorito"
          )
        ) : (
          "Votación cerrada"
        )}
      </p>
    </article>
  );
}
