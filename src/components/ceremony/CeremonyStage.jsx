import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Lock, Volume2, VolumeX } from "lucide-react";
import NomineeAvatar from "@/components/nominee/NomineeAvatar";
import { cn } from "@/lib/utils";
import EnvelopeReveal, { winnersOf } from "./EnvelopeReveal";

const OPENED_KEY = "ceremony-opened";
const SOUND_KEY = "ceremony-sound";

// Browser storage can be missing or blocked: the ceremony works without it.
const read = (key, fallback) => {
  try {
    return JSON.parse(sessionStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Not remembered, nothing else breaks.
  }
};

// The gala: one category at a time, each an envelope to open, and below them the winners revealed so far.
export default function CeremonyStage({ categories, isAdmin }) {
  const [opened, setOpened] = useState(() => read(OPENED_KEY, []));
  const [index, setIndex] = useState(() => Math.max(0, categories.findIndex((category) => !opened.includes(category.id))));
  const [sound, setSound] = useState(() => read(SOUND_KEY, true));
  const stage = useRef(null);
  const category = categories[index];

  if (!category) {
    return <p className="py-16 text-center text-muted-foreground">Todavía no hay categorías.</p>;
  }

  const markOpened = (id) =>
    setOpened((previous) => {
      const next = previous.includes(id) ? previous : [...previous, id];
      write(OPENED_KEY, next);
      return next;
    });

  const go = (next) => {
    setIndex(next);
    stage.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <section ref={stage} className="scroll-mt-24">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            aria-label="Categoría anterior"
            className="flex h-11 w-11 items-center justify-center border border-primary/40 text-primary transition-colors hover:bg-primary/10 disabled:opacity-30"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
            Categoría {index + 1} de {categories.length}
          </p>
          <button
            type="button"
            onClick={() => go(index + 1)}
            disabled={index === categories.length - 1}
            aria-label="Categoría siguiente"
            className="flex h-11 w-11 items-center justify-center border border-primary/40 text-primary transition-colors hover:bg-primary/10 disabled:opacity-30"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 text-center">
          <h2 className="font-display text-4xl leading-tight text-foreground sm:text-5xl">{category.title}</h2>
          {category.description && <p className="mx-auto mt-3 max-w-xl text-muted-foreground">{category.description}</p>}
        </div>

        <div className="relative mt-6 min-h-[26rem]">
          <EnvelopeReveal
            key={category.id}
            category={category}
            isAdmin={isAdmin}
            sound={sound}
            opened={opened.includes(category.id)}
            onOpened={() => markOpened(category.id)}
          />
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          {opened.includes(category.id) && index < categories.length - 1 && (
            <button
              type="button"
              onClick={() => go(index + 1)}
              className="inline-flex items-center gap-2 border border-primary/60 px-6 py-2.5 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              Siguiente categoría <ChevronRight aria-hidden="true" className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setSound(!sound);
              write(SOUND_KEY, !sound);
            }}
            aria-pressed={sound}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            {sound ? <Volume2 aria-hidden="true" className="h-4 w-4" /> : <VolumeX aria-hidden="true" className="h-4 w-4" />}
            {sound ? "Sonido activado" : "Sonido apagado"}
          </button>
        </div>
      </section>

      <section className="mt-20 border-t border-primary/25 pt-12">
        <h2 className="text-center font-display text-3xl text-foreground">Salón de la fama</h2>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          {opened.length} de {categories.length} sobres abiertos
        </p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((item, position) => {
            const revealed = opened.includes(item.id);
            const winners = winnersOf(item);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => go(position)}
                  className={cn(
                    "flex w-full items-center gap-3 border bg-card px-4 py-3 text-left transition-colors hover:border-primary",
                    position === index ? "border-primary" : "border-primary/25",
                  )}
                >
                  {revealed && winners[0] ? (
                    <NomineeAvatar name={winners[0].name} photoUrl={winners[0].photo_url} />
                  ) : (
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-primary/30 text-lg">
                      {revealed ? "—" : item.emoji}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-muted-foreground">{item.title}</span>
                    {revealed ? (
                      <span className="block truncate font-display text-lg text-primary">
                        {item.winners.length ? item.winners.join(" y ") : "Sin votos"}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 font-display text-lg italic text-foreground/50">
                        <Lock aria-hidden="true" className="h-3.5 w-3.5" /> Sobre sellado
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
