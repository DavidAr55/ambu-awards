import Envelope from "@/components/ceremony/Envelope";
import CountdownTimer from "@/components/home/CountdownTimer";

export default function SealedState({ eventDate, totalVotes = 0, voters = 0 }) {
  return (
    <div className="mx-auto max-w-xl px-6 py-16 text-center md:py-20">
      <Envelope className="mx-auto max-w-xs sm:max-w-sm" />

      <h2 className="mt-12 font-display text-4xl text-foreground md:text-5xl">Los sobres están sellados</h2>
      <p className="mx-auto mt-4 max-w-sm text-base leading-relaxed text-muted-foreground">
        Nadie ve los resultados hasta la noche de la presentación. Ni la organización. Bueno, la
        organización sí, pero prometió no decir nada.
      </p>

      <div className="mt-10">
        <CountdownTimer target={eventDate} />
      </div>

      <dl className="mt-12 flex items-center justify-center gap-12 border-t border-primary/25 pt-8">
        <div>
          <dt className="sr-only">Votos</dt>
          <dd className="font-display text-4xl text-foreground">{totalVotes}</dd>
          <dd className="mt-1 text-sm text-muted-foreground">votos</dd>
        </div>
        <div>
          <dt className="sr-only">Personas</dt>
          <dd className="font-display text-4xl text-foreground">{voters}</dd>
          <dd className="mt-1 text-sm text-muted-foreground">personas</dd>
        </div>
      </dl>
    </div>
  );
}
