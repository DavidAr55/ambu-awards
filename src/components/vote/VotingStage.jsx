import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Music, VolumeX } from "lucide-react";
import { MIN_NOMINEES } from "@/lib/nominees";
import { playSong, songUrl, stopSong } from "@/lib/song";
import { cn } from "@/lib/utils";
import NomineePoster from "@/components/nominee/NomineePoster";
import NomineeShowcase from "@/components/nominee/NomineeShowcase";

const MUTED_KEY = "song-muted";

// Remembered per browser; storage can be blocked, and then the music simply starts on.
const readMuted = () => {
  try {
    return localStorage.getItem(MUTED_KEY) === "1";
  } catch {
    return false;
  }
};

// One category to vote in: the same posters as the nominees page, each with its vote button.
export default function VotingStage({ category, selectedId, votingOpen, isNominee, pending, onVote }) {
  const [shown, setShown] = useState(null);
  const [muted, setMuted] = useState(readMuted);
  const [blocked, setBlocked] = useState(false);
  const songSrc = category.song ? songUrl(category) : null;

  // The category's song loops softly while people vote; it fades out when they move on.
  useEffect(() => {
    if (!songSrc || muted) return;
    let current = true;
    playSong(songSrc, { volume: 0.45, loop: true }).then((played) => current && setBlocked(!played));
    return () => {
      current = false;
      stopSong();
    };
  }, [songSrc, muted]);

  const toggleSong = () => {
    // The browser blocked autoplay: this click is the permission it was waiting for.
    if (blocked && !muted) {
      playSong(songSrc, { volume: 0.45, loop: true }).then((played) => setBlocked(!played));
      return;
    }
    try {
      localStorage.setItem(MUTED_KEY, muted ? "0" : "1");
    } catch {
      // Not remembered, nothing else breaks.
    }
    setMuted(!muted);
  };
  const ready = category.nominees.length >= MIN_NOMINEES;
  const closed = !votingOpen || isNominee || !ready;
  const chosen = (nominee) => !isNominee && selectedId === nominee.id;

  const notice = () => {
    if (isNominee) return "Estás nominado en esta categoría, así que aquí no puedes votar.";
    if (!ready) return `Faltan nominados: se necesitan al menos ${MIN_NOMINEES} para votar.`;
    return null;
  };

  const voteButton = (nominee, className) => (
    <button
      type="button"
      onClick={() => onVote(nominee.id)}
      disabled={closed || pending}
      aria-pressed={chosen(nominee)}
      aria-label={`${chosen(nominee) ? "Tu voto:" : "Votar por"} ${nominee.name}`}
      className={cn(
        "flex h-12 items-center justify-center gap-2 rounded-sm border text-[15px] font-medium transition active:scale-95 disabled:cursor-not-allowed",
        chosen(nominee)
          ? "border-crimson bg-crimson text-crimson-foreground"
          : "border-primary bg-primary text-primary-foreground hover:scale-105 disabled:border-border disabled:bg-transparent disabled:text-muted-foreground disabled:hover:scale-100",
        className,
      )}
    >
      {chosen(nominee) ? (
        <>
          <Check aria-hidden="true" className="h-4 w-4" strokeWidth={3} /> Tu voto
        </>
      ) : (
        "Votar"
      )}
    </button>
  );

  return (
    <section className="relative isolate text-center">
      <div aria-hidden="true" className="stage-light pointer-events-none absolute inset-x-0 -top-10 -z-10 h-96" />
      <span aria-hidden="true" className="inline-block text-4xl drop-shadow-[0_0_24px_hsl(var(--primary)/0.7)]">
        {category.emoji}
      </span>
      <h2 className="gold-text mx-auto max-w-3xl text-balance pb-1 font-display text-3xl leading-tight md:text-5xl">
        {category.title}
      </h2>
      {category.description && (
        <p className="mx-auto mt-2 max-w-xl text-balance text-muted-foreground">{category.description}</p>
      )}
      {category.song && (
        <button
          type="button"
          onClick={toggleSong}
          aria-pressed={!muted && !blocked}
          className="mt-3 inline-flex max-w-full items-center gap-2 rounded-full border border-primary/40 px-4 py-1.5 text-sm text-primary transition-colors hover:bg-primary/10"
        >
          {muted || blocked ? <VolumeX aria-hidden="true" className="h-4 w-4 shrink-0" /> : <Music aria-hidden="true" className="h-4 w-4 shrink-0 animate-pulse" />}
          <span className="truncate">{blocked && !muted ? "Toca para escuchar la canción" : muted ? "Música apagada" : category.song.title}</span>
        </button>
      )}
      {notice() && <p className="mt-4 font-display text-lg italic text-primary">{notice()}</p>}

      <ul className="stage mt-6 flex flex-wrap justify-center gap-x-3 gap-y-8 sm:gap-x-7">
        {category.nominees.map((nominee, position) => (
          <motion.li
            key={nominee.id}
            initial={{ opacity: 0, y: 90, rotate: position % 2 ? 7 : -7 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ type: "spring", stiffness: 140, damping: 15, delay: Math.min(position, 6) * 0.08 }}
            className="flex w-[calc(50%-0.375rem)] flex-col gap-3 sm:w-52 lg:w-56"
          >
            <NomineePoster nominee={nominee} selected={chosen(nominee)} onOpen={() => setShown(position)} />
            {voteButton(nominee, "w-full")}
          </motion.li>
        ))}
      </ul>

      <NomineeShowcase
        category={category}
        index={shown}
        onIndexChange={setShown}
        renderAction={(nominee) => voteButton(nominee, "min-w-40 px-8")}
      />
    </section>
  );
}
