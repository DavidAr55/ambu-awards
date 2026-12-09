import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Envelope from "@/components/ceremony/Envelope";
import NomineeAvatar from "@/components/nominee/NomineeAvatar";

const GOLD = ["#b38f45", "#d9bd77", "#f1e8d6", "#8c7024", "#e2c987"];

async function burst() {
  const confetti = (await import("canvas-confetti")).default;
  confetti({ particleCount: 110, spread: 70, startVelocity: 40, origin: { y: 0.6 }, colors: GOLD });
  setTimeout(() => confetti({ particleCount: 50, spread: 100, origin: { y: 0.5 }, colors: GOLD }), 220);
}

// `isAdmin` also tells the organizers when the winner was fixed, and whom the votes chose.
export default function WinnerCard({ category, isAdmin = false }) {
  const [open, setOpen] = useState(false);
  const [opening, setOpening] = useState(false);
  const top = Math.max(1, ...category.nominees.map((nominee) => nominee.votes));
  const surprise = category.surpriseWinner;
  // Someone nobody could vote for: the surprise of the night.
  const offBallot = surprise && !surprise.on_ballot;

  // The flap lifts first; the announcement appears once it is open.
  const reveal = async () => {
    setOpening(true);
    await new Promise((resolve) => setTimeout(resolve, 650));
    setOpen(true);
    await burst();
  };

  return (
    <article className="frame-double relative bg-card p-7 sm:p-8">
      <h3 className="text-center font-display text-2xl leading-tight text-foreground">{category.title}</h3>

      <AnimatePresence mode="wait" initial={false}>
        {!open ? (
          <motion.div
            key="sealed"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="mt-6 flex flex-col items-center text-center"
          >
            <Envelope open={opening} className="max-w-[16rem]" />
            <button
              type="button"
              onClick={reveal}
              disabled={opening}
              className="mt-6 border border-primary/50 px-6 py-2.5 text-[15px] text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none"
            >
              Abrir sobre
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="open"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mt-6 text-center">
              <p className="font-display text-xl italic text-primary">
                {offBallot ? "Sorpresa: el Felix es para…" : category.tie ? "Hay empate, y el Felix es para…" : "Y el Felix es para…"}
              </p>
              {offBallot && (
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-4 flex justify-center"
                >
                  <NomineeAvatar name={surprise.name} photoUrl={surprise.photo_url} className="h-24 w-24 border-2 border-primary text-2xl" />
                </motion.div>
              )}
              <p className="mt-3 font-display text-4xl font-medium leading-tight gold-text">
                {category.winners.length > 0 ? category.winners.join(" y ") : "Nadie: sin votos"}
              </p>
              {offBallot && (
                <p className="mt-2 font-display text-lg italic text-foreground/80">
                  {surprise.reason || "No estaba en la boleta"}
                </p>
              )}
              {isAdmin && surprise && (
                <p className="mt-3 text-sm text-primary">
                  Ganador sorpresa · por votos: {category.votedWinners.length ? category.votedWinners.join(" y ") : "nadie"}
                </p>
              )}
              <p className="mt-3 text-sm text-muted-foreground">
                {category.totalVotes} {category.totalVotes === 1 ? "voto" : "votos"} en la categoría
              </p>
            </div>

            <ul className="mt-7 space-y-3 border-t border-primary/25 pt-6">
              {[...category.nominees]
                .sort((a, b) => b.votes - a.votes)
                .map((nominee) => (
                  <li key={nominee.id} className="flex items-center gap-3">
                    <NomineeAvatar name={nominee.name} photoUrl={nominee.photo_url} size="sm" />
                    <span className="w-28 shrink-0 truncate text-[15px] text-foreground/90">{nominee.name}</span>
                    <span className="h-px flex-1 bg-border">
                      <motion.span
                        initial={{ width: 0 }}
                        animate={{ width: `${(nominee.votes / top) * 100}%` }}
                        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                        className="block h-[3px] -translate-y-px bg-primary"
                      />
                    </span>
                    <span className="w-6 text-right text-[15px] tabular-nums text-foreground/80">{nominee.votes}</span>
                  </li>
                ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
