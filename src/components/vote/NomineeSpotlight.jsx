import { Button } from "@/components/ui/button";
import NomineeAvatar from "@/components/nominee/NomineeAvatar";
import { cn } from "@/lib/utils";

export default function NomineeSpotlight({ nominee, selected, pending, votingOpen, ready, isNominee, onVote }) {
  const buttonLabel = () => {
    if (!votingOpen) return selected ? "Votación cerrada · tu voto" : "Votación cerrada";
    if (isNominee) return "No puedes votar";
    if (!ready) return "Aún no disponible";
    return selected ? "Tu voto" : "Votar";
  };

  return (
    <article className="frame-ivory relative flex flex-col items-center bg-ivory p-7 text-center text-ivory-foreground">
      <NomineeAvatar
        name={nominee.name}
        photoUrl={nominee.photo_url}
        size="lg"
        className="border-ivory-foreground/35 bg-transparent text-ivory-foreground/75 outline-ivory-foreground/20"
      />
      <h3 className="mt-5 font-display text-2xl leading-tight">{nominee.name}</h3>
      {nominee.reason && (
        <p className="mt-3 min-h-[3rem] font-display text-base italic leading-snug text-ivory-foreground/70">
          “{nominee.reason}”
        </p>
      )}
      <Button
        onClick={onVote}
        disabled={!votingOpen || !ready || isNominee || pending}
        variant="outline"
        className={cn(
          "mt-5 w-full",
          selected
            ? "border-crimson bg-crimson text-crimson-foreground hover:bg-crimson/90 hover:text-crimson-foreground"
            : "border-ivory-foreground/40 text-ivory-foreground hover:bg-ivory-foreground/10 hover:text-ivory-foreground",
        )}
      >
        {buttonLabel()}
      </Button>
    </article>
  );
}
