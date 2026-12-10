import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { RotateCcw, Stamp } from "lucide-react";
import { POSTER_SHAPE, PosterFace } from "@/components/nominee/NomineePoster";
import { cannons, crack, drumroll, fanfare, shimmer, whoosh } from "./effects";
import { playSong, songUrl, stopSong } from "@/lib/song";
import VoteTally from "./VoteTally";

// How long each act lasts, in ms. With reduced motion everything is nearly instant.
const ACTS = { tension: 2000, break: 500, flap: 900, rise: 1500, morph: 800, flip: 1000, hold: 1800 };
const EASE = [0.22, 1, 0.36, 1];
const FOLDS = "polygon(0 100%, 0 0, 50% 58%, 100% 0, 100% 100%)";
const FLAP = "polygon(0 0, 100% 0, 50% 100%)";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const random = (min, max) => min + Math.random() * (max - min);

// The people who won, as nominee objects: the surprise winner, or whoever the votes chose.
export function winnersOf(category) {
  if (category.surpriseWinner) return [category.surpriseWinner];
  return category.winners.map((name) => category.nominees.find((nominee) => nominee.name === name)).filter(Boolean);
}

// One category: a sealed envelope that, once its seal is broken, opens and gives up a card with the winner.
// If the category has a song, it starts when the seal breaks.
// Acts: sealed → tension → break → flap → rise → reveal → flip → won.
export default function EnvelopeReveal({ category, isAdmin, sound, opened, onOpened }) {
  const still = useReducedMotion();
  const winners = winnersOf(category);
  const [phase, setPhase] = useState(opened ? "won" : "sealed");
  const alive = useRef(true);
  const soundOn = useRef(sound);
  soundOn.current = sound;

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      stopSong();
    };
  }, []);

  // Muting the ceremony also silences the category's song.
  useEffect(() => {
    if (!sound) stopSong();
  }, [sound]);

  const play = (effect) => soundOn.current && effect();

  // Moves to the next act after `ms`, unless the category changed meanwhile.
  const act = async (next, ms) => {
    setPhase(next);
    await wait(still ? Math.min(ms, 150) : ms);
    if (!alive.current) throw new Error("left");
  };

  const open = async () => {
    try {
      play(() => drumroll(ACTS.tension / 1000));
      await act("tension", ACTS.tension);
      play(crack);
      // The category's own song bursts in as the seal breaks.
      if (category.song) play(() => playSong(songUrl(category), { volume: 0.85 }));
      await act("break", ACTS.break);
      play(whoosh);
      await act("flap", ACTS.flap);
      play(shimmer);
      await act("rise", ACTS.rise);
      await act("reveal", ACTS.morph);
      setPhase("flip");
      await wait(still ? 0 : ACTS.flip / 2);
      if (!alive.current) return;
      play(fanfare);
      cannons();
      await wait(still ? 300 : ACTS.flip / 2 + ACTS.hold);
      if (!alive.current) return;
      setPhase("won");
      onOpened();
    } catch {
      // The category changed in the middle of the show.
    }
  };

  if (phase === "won") {
    return (
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
        <Result category={category} winners={winners} isAdmin={isAdmin} still={still} />
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setPhase("sealed")}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" /> Volver a abrir el sobre
          </button>
        </div>
      </motion.div>
    );
  }

  const detached = phase === "reveal" || phase === "flip";

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-[27rem] w-full max-w-md sm:h-[31rem]" style={{ perspective: 1400 }}>
        <GodRays on={phase === "rise" || detached} tension={phase === "tension"} still={still} />
        <GoldDust still={still} />

        <AnimatePresence>
          {!detached && (
            <motion.div
              key="envelope"
              exit={{ y: 180, opacity: 0, rotateX: 25, transition: { duration: 0.7, ease: [0.4, 0, 1, 1] } }}
              className="absolute inset-0 flex items-center px-4 pt-10"
            >
              <Envelope phase={phase} category={category} still={still} />
            </motion.div>
          )}
        </AnimatePresence>

        {detached && (
          <div className="absolute inset-0 flex items-center justify-center">
            <WinnerCard category={category} winner={winners[0]} flipped={phase === "flip"} />
          </div>
        )}
      </div>

      <div className="h-16">
        <AnimatePresence>
          {phase === "sealed" && (
            <motion.button
              type="button"
              onClick={open}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
              className="inline-flex items-center gap-2 border border-primary bg-primary px-8 py-3 font-display text-lg text-primary-foreground shadow-[0_0_40px_-8px_hsl(var(--primary)/0.8)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Stamp aria-hidden="true" className="h-5 w-5" /> Romper el sello
            </motion.button>
          )}
        </AnimatePresence>
        <p className="sr-only" aria-live="polite">
          {phase === "tension" ? "Abriendo el sobre…" : detached ? "Y el Felix es para…" : ""}
        </p>
      </div>
    </div>
  );
}

// The envelope, drawn in layers: back, the card inside, the front pocket, the flap and the wax seal.
function Envelope({ phase, category, still }) {
  const tension = phase === "tension";
  const flapOpen = phase === "flap" || phase === "rise";
  const sealGone = phase !== "sealed" && phase !== "tension";

  return (
    <motion.div
      aria-hidden="true"
      animate={
        still
          ? undefined
          : phase === "sealed"
            ? { y: [0, -14, 0], rotateY: [-10, 10, -10], rotateX: [6, -3, 6] }
            : tension
              ? { y: -16, rotateY: 0, rotateX: 0, x: [0, -1, 2, -3, 3, -4, 5, -6, 6, -7, 7, -5, 0], scale: [1, 1.04] }
              : { y: 0, x: 0, rotateY: 0, rotateX: 0, scale: phase === "break" ? 1.06 : 1 }
      }
      transition={
        phase === "sealed"
          ? { duration: 6, repeat: Infinity, ease: "easeInOut" }
          : tension
            ? { duration: ACTS.tension / 1000, ease: "easeIn" }
            : { duration: 0.4, ease: EASE }
      }
      className="relative aspect-[3/2] w-full drop-shadow-[0_40px_40px_rgba(0,0,0,0.7)]"
      style={{ perspective: 900 }}
    >
      {/* Back, with the inner lining that shows once the flap opens */}
      <div className="absolute inset-0 bg-[#cdbd9c]" />
      <div className="absolute inset-0 bg-[linear-gradient(160deg,#3b2d1a,#1c150c)]" style={{ clipPath: "polygon(0 0, 100% 0, 50% 58%)" }} />

      {/* The card waiting inside */}
      <motion.div
        animate={{ y: phase === "rise" ? "-68%" : "0%" }}
        transition={{ duration: ACTS.rise / 1000, ease: [0.5, 0, 0.2, 1] }}
        className="absolute inset-x-[7%] top-[6%] z-10 h-[90%]"
      >
        <CardFront category={category} />
      </motion.div>

      {/* Front pocket */}
      <div className="absolute inset-0 z-20 bg-[#ece0c7]" style={{ clipPath: FOLDS }} />
      <div className="absolute inset-0 z-20 bg-[#e3d5b8]" style={{ clipPath: "polygon(0 100%, 50% 46%, 100% 100%)" }} />
      <div className="absolute inset-0 z-20 bg-[linear-gradient(180deg,transparent_55%,rgba(0,0,0,0.12))]" style={{ clipPath: FOLDS }} />

      {/* Flap: swings open in 3D, then drops behind the card */}
      <motion.div
        initial={false}
        animate={{ rotateX: flapOpen ? 180 : 0, backgroundColor: flapOpen ? "#bfa77d" : "#f1e8d6" }}
        transition={{ duration: still ? 0 : ACTS.flap / 1000, ease: [0.45, 0, 0.2, 1] }}
        className="absolute inset-x-0 top-0 h-[58%] origin-top"
        style={{ clipPath: FLAP, zIndex: phase === "rise" ? 5 : 30, filter: "drop-shadow(0 3px 2px rgba(0,0,0,0.3))" }}
      />

      <Seal tension={tension} broken={sealGone} still={still} />
    </motion.div>
  );
}

// Crimson wax with an F. It glows and cracks under tension, then bursts into halves and shards.
function Seal({ tension, broken, still }) {
  const [shards] = useState(() =>
    Array.from({ length: 14 }, () => ({ x: random(-160, 160), y: random(-120, 140), rotate: random(-360, 360), size: random(5, 12) })),
  );

  return (
    <div className="absolute left-1/2 top-[58%] z-40 aspect-square h-[24%] -translate-x-1/2 -translate-y-1/2">
      {!broken ? (
        <motion.div
          animate={
            tension && !still
              ? {
                  scale: [1, 1.08, 1, 1.12, 1, 1.16],
                  boxShadow: ["0 0 0 0 rgba(226,201,135,0)", "0 0 40px 10px rgba(226,201,135,0.6)", "0 0 70px 22px rgba(255,236,170,0.9)"],
                }
              : { scale: [1, 1.04, 1], boxShadow: "0 4px 10px rgba(0,0,0,0.5)" }
          }
          transition={tension ? { duration: ACTS.tension / 1000, ease: "easeIn" } : { duration: 2.4, repeat: Infinity }}
          className="relative flex h-full w-full items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#c2344a,#7a1424_70%)]"
        >
          <span className="absolute inset-[12%] rounded-full border-2 border-[#f3c6a8]/30" />
          <span className="font-display text-[clamp(1.25rem,4vw,2rem)] italic text-[#f3c6a8]/85">F</span>
          {tension && (
            <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
              {["M50 8 L46 30 L55 44 L48 60", "M50 50 L72 40 L88 46", "M48 60 L38 78 L42 94", "M50 50 L26 54 L12 44"].map((d, index) => (
                <motion.path
                  key={d}
                  d={d}
                  fill="none"
                  stroke="#ffe7a3"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ delay: 0.5 + index * 0.3, duration: 0.5 }}
                  style={{ filter: "drop-shadow(0 0 3px #ffe7a3)" }}
                />
              ))}
            </svg>
          )}
        </motion.div>
      ) : (
        <>
          {[-1, 1].map((side) => (
            <motion.span
              key={side}
              initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
              animate={{ x: side * 120, y: 160, rotate: side * 70, opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.3, 0, 0.6, 1] }}
              className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,#c2344a,#7a1424_70%)]"
              style={{ clipPath: side < 0 ? "polygon(0 0, 52% 0, 44% 50%, 55% 100%, 0 100%)" : "polygon(52% 0, 100% 0, 100% 100%, 55% 100%, 44% 50%)" }}
            />
          ))}
          {shards.map((shard, index) => (
            <motion.span
              key={index}
              initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
              animate={{ x: shard.x, y: shard.y, opacity: 0, rotate: shard.rotate }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="absolute left-1/2 top-1/2 bg-[#9e1d30]"
              style={{ width: shard.size, height: shard.size, clipPath: "polygon(50% 0, 100% 70%, 20% 100%)" }}
            />
          ))}
          <motion.span
            initial={{ opacity: 1, scale: 0.3 }}
            animate={{ opacity: 0, scale: 4 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 rounded-full bg-[radial-gradient(circle,#fff8e1,#e2c987_40%,transparent_70%)]"
          />
        </>
      )}
    </div>
  );
}

// The card as it comes out of the envelope.
function CardFront({ category }) {
  return (
    <div className="frame-ivory flex h-full w-full flex-col items-center justify-center bg-ivory px-4 text-center text-ivory-foreground shadow-[0_10px_30px_rgba(0,0,0,0.35)]">
      <span className="text-[11px] uppercase tracking-[0.35em] text-[#8c7024]">Los Felix Awords</span>
      <span className="mt-2 line-clamp-2 font-display text-lg leading-tight">{category.title}</span>
      <span className="mt-2 font-display text-sm italic text-[#8c7024]">Y el Felix es para…</span>
    </div>
  );
}

// The card, out of the envelope and centre stage: it flips to show who won.
function WinnerCard({ category, winner, flipped }) {
  return (
    <motion.div
      initial={{ y: -70, scale: 0.7, opacity: 0.6 }}
      animate={{ y: 0, scale: 1, opacity: 1 }}
      transition={{ duration: ACTS.morph / 1000, ease: EASE }}
      className="relative aspect-[3/4.4] w-60 sm:w-72"
      style={{ perspective: 1200 }}
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0, scale: flipped ? [1, 1.12, 1] : 1 }}
        transition={{ duration: ACTS.flip / 1000, ease: [0.6, 0, 0.2, 1] }}
        className="relative h-full w-full"
        style={{ transformStyle: "preserve-3d" }}
      >
        <div className="absolute inset-0" style={{ backfaceVisibility: "hidden" }}>
          <CardFront category={category} />
        </div>
        <div
          className={`${POSTER_SHAPE} absolute inset-0 border-2 border-primary shadow-[0_0_90px_-6px_hsl(var(--primary)/0.85)]`}
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          {winner ? (
            <PosterFace name={category.winners.join(" y ")} photoUrl={winner.photo_url} />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center font-display text-3xl italic text-primary">Sin votos</span>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// Light pouring out of the envelope.
function GodRays({ on, tension, still }) {
  return (
    // The outer box centres the light; framer-motion owns the transform of the boxes inside it.
    <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[46rem] w-[46rem] -translate-x-1/2 -translate-y-1/2">
      <motion.div
        initial={false}
        animate={{ opacity: on ? 1 : tension ? 0.45 : 0.15, scale: on ? 1.15 : 1 }}
        transition={{ duration: 0.9 }}
        className="h-full w-full"
      >
        <motion.div
          className="sunburst h-full w-full"
          animate={still ? undefined : { rotate: 360 }}
          transition={{ duration: on ? 18 : 50, repeat: Infinity, ease: "linear" }}
        />
        <div className="absolute inset-[30%] rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.35),transparent_70%)] blur-xl" />
      </motion.div>
    </div>
  );
}

// Specks of gold drifting up through the light.
function GoldDust({ still }) {
  const [specks] = useState(() =>
    Array.from({ length: 22 }, () => ({ left: random(5, 95), delay: random(0, 6), duration: random(5, 9), size: random(2, 4) })),
  );
  if (still) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {specks.map((speck, index) => (
        <motion.span
          key={index}
          className="absolute bottom-0 rounded-full bg-[#f1d58a] shadow-[0_0_6px_#f1d58a]"
          style={{ left: `${speck.left}%`, width: speck.size, height: speck.size }}
          animate={{ y: [0, -460], opacity: [0, 1, 0] }}
          transition={{ duration: speck.duration, delay: speck.delay, repeat: Infinity, ease: "linear" }}
        />
      ))}
    </div>
  );
}

function Result({ category, winners, isAdmin, still }) {
  const surprise = category.surpriseWinner;
  const offBallot = surprise && !surprise.on_ballot;

  return (
    <div className="grid items-center gap-10 md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
      <div className="relative mx-auto flex w-full max-w-[18rem] justify-center gap-3">
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[40rem] w-[40rem] -translate-x-1/2 -translate-y-1/2">
          <motion.div
            className="sunburst h-full w-full"
            animate={still ? undefined : { rotate: 360 }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          />
        </div>
        {winners.length ? (
          winners.map((winner) => (
            <div key={winner.id} className={`${POSTER_SHAPE} border-2 border-primary shadow-[0_0_80px_-10px_hsl(var(--primary)/0.75)]`}>
              <PosterFace name={winner.name} photoUrl={winner.photo_url} />
            </div>
          ))
        ) : (
          <div className={`${POSTER_SHAPE} flex items-center justify-center`}>
            <span className="font-display text-7xl italic text-primary/60">?</span>
          </div>
        )}
      </div>

      <div className="text-center md:text-left">
        <p className="font-display text-xl italic text-primary">
          {offBallot ? "Sorpresa: el Felix es para…" : category.tie ? "Hay empate, y el Felix es para…" : "Y el Felix es para…"}
        </p>
        <p className="mt-2 font-display text-4xl font-medium leading-tight gold-text sm:text-5xl">
          {category.winners.length > 0 ? category.winners.join(" y ") : "Nadie: sin votos"}
        </p>
        {offBallot ? (
          <p className="mt-3 font-display text-lg italic text-foreground/80">{surprise.reason || "No estaba en la boleta"}</p>
        ) : (
          winners.length === 1 && winners[0].reason && <p className="mt-3 font-display text-lg italic text-foreground/80">{winners[0].reason}</p>
        )}
        {isAdmin && surprise && (
          <p className="mt-3 text-sm text-primary">
            Ganador sorpresa · por votos: {category.votedWinners.length ? category.votedWinners.join(" y ") : "nadie"}
          </p>
        )}
        <p className="mt-3 text-sm text-muted-foreground">
          {category.totalVotes} {category.totalVotes === 1 ? "voto" : "votos"} en la categoría
        </p>
        <VoteTally nominees={category.nominees} className="mt-6 space-y-3 border-t border-primary/25 pt-5 text-left" />
      </div>
    </div>
  );
}
