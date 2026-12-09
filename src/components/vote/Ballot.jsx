import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import confetti from "canvas-confetti";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import useMyVotes from "@/hooks/useMyVotes";
import useCastVote from "@/hooks/useCastVote";
import { useAuth } from "@/lib/AuthContext";
import { isNomineeIn, MIN_NOMINEES } from "@/lib/nominees";
import { Button } from "@/components/ui/button";
import AddNomineesDialog from "@/components/admin/AddNomineesDialog";
import CategoryRail from "./CategoryRail";
import VotingStage from "./VotingStage";

const SLIDE = {
  enter: (direction) => ({ opacity: 0, x: direction * 160 }),
  center: { opacity: 1, x: 0 },
  exit: (direction) => ({ opacity: 0, x: direction * -160 }),
};

// The ballot, one category at a time. The address says which one.
export default function Ballot({ categories, votingOpen, categoryId }) {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { votes, setVotes, loaded } = useMyVotes();
  const [direction, setDirection] = useState(1);
  const top = useRef(null);

  const { cast, pendingCategory } = useCastVote((category, nomineeId) => {
    setVotes((previous) => ({ ...previous, [category]: nomineeId }));
    confetti({
      particleCount: 140,
      spread: 100,
      startVelocity: 45,
      origin: { y: 0.65 },
      colors: ["#e2c987", "#c4a054", "#f4ead3", "#7a1626"],
      disableForReducedMotion: true,
    });
  });

  const voted = new Set(
    categories.filter((item) => item.nominees.some((nominee) => nominee.id === votes[item.id])).map((item) => item.id),
  );
  // The categories this person can vote in.
  const votable = categories.filter((item) => item.nominees.length >= MIN_NOMINEES && !isNomineeIn(item, user));
  const done = votable.filter((item) => voted.has(item.id)).length;
  const index = categories.findIndex((item) => item.id === categoryId);
  const category = categories[index];

  const goTo = (id, replace = false) => {
    setDirection(categories.findIndex((item) => item.id === id) < index ? -1 : 1);
    navigate({ to: "/categories/$categoryId", params: { categoryId: id }, replace, resetScroll: false });
    if (top.current?.getBoundingClientRect().top < 0) top.current.scrollIntoView();
  };

  // Without a category in the address, open the first one still waiting for a vote.
  const start = !categoryId && loaded ? (votable.find((item) => !voted.has(item.id)) ?? categories[0])?.id : null;
  useEffect(() => {
    if (start) navigate({ to: "/categories/$categoryId", params: { categoryId: start }, replace: true });
  }, [start, navigate]);

  if (categories.length === 0 || (categoryId && !category)) {
    return (
      <div className="mx-auto max-w-md px-6 py-28 text-center">
        <h1 className="font-display text-3xl">
          {categories.length === 0 ? "Todavía no hay categorías" : "Categoría no encontrada"}
        </h1>
        {categories.length > 0 && (
          <Link to="/categories" className="mt-6 inline-block text-primary underline-offset-4 hover:underline">
            Volver a la boleta
          </Link>
        )}
      </div>
    );
  }

  if (!category) return <p className="py-32 text-center text-muted-foreground">Abriendo tu boleta…</p>;

  const previous = categories[(index - 1 + categories.length) % categories.length];
  const following = categories[(index + 1) % categories.length];
  const nextPending = [...categories.slice(index + 1), ...categories.slice(0, index)].find(
    (item) => votable.includes(item) && !voted.has(item.id),
  );
  const complete = votable.length > 0 && done === votable.length;

  return (
    <MotionConfig reducedMotion="user">
      <div ref={top} className="scroll-mt-16 border-b border-primary/25 py-3 text-center md:scroll-mt-20">
        <h1 className="font-display text-3xl text-foreground">La boleta</h1>
        <p className="mt-1 px-4 text-sm text-muted-foreground">
          {!votingOpen && "La votación está cerrada: no se pueden emitir ni cambiar votos."}
          {votingOpen && !isAuthenticated && "Un voto por categoría. Inicia sesión para votar."}
          {votingOpen && isAuthenticated && !complete &&
            (votable.length > 0 ? `Llevas ${done} de ${votable.length} categorías.` : "No hay categorías en las que puedas votar.")}
          {votingOpen && complete && (
            <>
              ¡Boleta completa! Puedes cambiar tus votos hasta que se abran los sobres.{" "}
              <Link to="/ceremony" className="text-primary underline underline-offset-4">
                Ir a la ceremonia
              </Link>
            </>
          )}
        </p>
        {isAuthenticated && votable.length > 0 && (
          <div
            role="progressbar"
            aria-label="Categorías votadas"
            aria-valuemin={0}
            aria-valuemax={votable.length}
            aria-valuenow={done}
            className="mx-auto mt-3 h-1.5 w-64 overflow-hidden rounded-full bg-secondary"
          >
            <motion.div
              className="h-full bg-primary"
              initial={false}
              animate={{ width: `${votable.length ? (done / votable.length) * 100 : 0}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
            />
          </div>
        )}
        <CategoryRail categories={categories} currentId={category.id} voted={voted} onSelect={goTo} />
      </div>

      <div className="mx-auto max-w-6xl overflow-x-clip px-4 py-6 sm:px-6">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={category.id}
            custom={direction}
            variants={SLIDE}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <p className="mb-1 text-center text-sm tabular-nums text-muted-foreground">
              Categoría {index + 1} de {categories.length}
            </p>
            <VotingStage
              category={category}
              selectedId={votes[category.id]}
              votingOpen={votingOpen}
              isNominee={isNomineeIn(category, user)}
              pending={pendingCategory === category.id}
              onVote={(nomineeId) => votes[category.id] !== nomineeId && cast(category.id, nomineeId)}
            />
          </motion.div>
        </AnimatePresence>

        <div className="mt-12 flex items-center justify-center gap-3">
          <Button variant="outline" className="h-12" onClick={() => goTo(previous.id)} aria-label="Categoría anterior">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          {nextPending && votingOpen ? (
            <Button className="h-12 px-6" onClick={() => goTo(nextPending.id)}>
              {voted.has(category.id) ? "Siguiente por votar" : "Saltar por ahora"}
            </Button>
          ) : null}
          <Button variant="outline" className="h-12" onClick={() => goTo(following.id)} aria-label="Categoría siguiente">
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>

        {user?.role === "admin" && (
          <div className="mt-12 flex flex-col items-center gap-2 border-t border-primary/25 pt-8 text-center">
            <p className="text-sm text-muted-foreground">Solo lo ven los organizadores</p>
            <AddNomineesDialog
              // Keyed so the selection never carries over to another category.
              key={category.id}
              category={category}
              trigger={<Button variant="outline">Nominar a alguien</Button>}
            />
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
