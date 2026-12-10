import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Ornament from "@/components/site/Ornament";
import { POSTER_SHAPE, PosterFace } from "@/components/nominee/NomineePoster";
import { cn } from "@/lib/utils";

const SECONDS_PER_CATEGORY = 7;
const MAX_CARDS = 5;

const pad = (value) => String(value).padStart(2, "0");

// The home page's spotlight: one category at a time, its nominees dealt like a hand of cards,
// moving on by itself until someone points at it.
export default function CategoriesPreview({ categories = [] }) {
  const still = useReducedMotion();
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  if (categories.length === 0) return null;

  const category = categories[current % categories.length];
  const go = (step) => setCurrent((index) => (index + step + categories.length) % categories.length);

  return (
    <section
      className="relative isolate overflow-x-clip py-20 md:py-28"
      onPointerEnter={(event) => event.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setPaused(false)}
    >
      <div aria-hidden="true" className="stage-light pointer-events-none absolute inset-x-0 top-24 -z-10 h-[34rem]" />

      <div className="mx-auto max-w-6xl px-6">
        <div className="text-center">
          <h2 className="font-display text-4xl text-foreground md:text-6xl">Las categorías</h2>
          <Ornament className="mt-6" />
        </div>

        <div className="mt-14 grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="text-center lg:text-left"
              aria-live="polite"
            >
              <p className="font-display text-lg italic text-primary">
                Categoría {pad(current + 1)} <span className="text-muted-foreground">/ {pad(categories.length)}</span>
              </p>
              <span aria-hidden="true" className="mt-4 inline-block text-6xl drop-shadow-[0_0_24px_hsl(var(--primary)/0.7)]">
                {category.emoji}
              </span>
              <h3 className="gold-text mt-3 text-balance pb-1 font-display text-4xl leading-tight md:text-5xl">
                {category.title}
              </h3>
              {category.description && (
                <p className="mx-auto mt-4 line-clamp-3 max-w-md text-[15px] text-muted-foreground lg:mx-0">
                  {category.description}
                </p>
              )}
              <p className="mt-4 text-sm uppercase tracking-[0.25em] text-muted-foreground">
                {category.nominees.length} {category.nominees.length === 1 ? "nominado" : "nominados"}
                {category.song && " · con canción"}
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <Button asChild>
                  <Link to="/categories/$categoryId" params={{ categoryId: category.id }}>
                    Ver nominados
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/categories">Todas las categorías</Link>
                </Button>
              </div>
            </motion.div>
          </AnimatePresence>

          <Fan category={category} still={still} />
        </div>

        <div className="mt-14 flex items-center gap-4">
          <ArrowButton label="Categoría anterior" onClick={() => go(-1)}>
            <ChevronLeft className="h-5 w-5" />
          </ArrowButton>

          <ol className="flex flex-1 gap-1.5">
            {categories.map((item, index) => (
              <li key={item.id} className="flex-1">
                <button
                  type="button"
                  onClick={() => setCurrent(index)}
                  aria-label={item.title}
                  aria-current={index === current ? "true" : undefined}
                  title={item.title}
                  className="group block w-full py-2"
                >
                  <span className="relative block h-[3px] overflow-hidden rounded-full bg-primary/20 transition group-hover:bg-primary/45">
                    {index < current && <span className="absolute inset-0 bg-primary/60" />}
                    {index === current && (
                      <span
                        key={category.id}
                        className="absolute inset-0 origin-left bg-primary"
                        style={
                          still
                            ? undefined
                            : {
                                animation: `spotlight-progress ${SECONDS_PER_CATEGORY}s linear forwards`,
                                animationPlayState: paused ? "paused" : "running",
                              }
                        }
                        onAnimationEnd={() => go(1)}
                      />
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <ArrowButton label="Siguiente categoría" onClick={() => go(1)}>
            <ChevronRight className="h-5 w-5" />
          </ArrowButton>
        </div>
      </div>
    </section>
  );
}

function ArrowButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/40 text-primary transition hover:bg-primary hover:text-primary-foreground"
    >
      {children}
    </button>
  );
}

// The nominees fanned out from a common pivot, dealt again whenever the category changes.
function Fan({ category, still }) {
  const nominees = category.nominees.slice(0, MAX_CARDS);
  const middle = (nominees.length - 1) / 2;

  return (
    <Link
      to="/categories/$categoryId"
      params={{ categoryId: category.id }}
      aria-label={`Ver los nominados de ${category.title}`}
      className="relative block h-[19rem] sm:h-[24rem]"
    >
      <AnimatePresence initial={false}>
        {nominees.length === 0 ? (
          <motion.p
            key={`${category.id}-empty`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center font-display text-xl italic text-muted-foreground"
          >
            Aún sin nominados
          </motion.p>
        ) : (
          nominees.map((nominee, position) => {
            const offset = position - middle;
            return (
              // The static wrapper centres the card; framer-motion owns the card's own transform.
              <div
                key={`${category.id}-${nominee.id}`}
                className="pointer-events-none absolute inset-0 flex items-end justify-center"
                style={{ zIndex: 10 - Math.round(Math.abs(offset) * 2) }}
              >
                <motion.div
                  initial={still ? { opacity: 0 } : { opacity: 0, y: 160, rotate: 0, x: "0%" }}
                  animate={{
                    opacity: 1,
                    y: `${offset * offset * 4}%`,
                    rotate: offset * 9,
                    x: `${offset * 58}%`,
                  }}
                  exit={still ? { opacity: 0 } : { opacity: 0, y: -60, scale: 0.9, transition: { duration: 0.3 } }}
                  transition={{ type: "spring", stiffness: 140, damping: 16, delay: still ? 0 : 0.25 + position * 0.08 }}
                  style={{ transformOrigin: "50% 120%" }}
                  className="w-32 sm:w-44"
                >
                  <span
                    className={cn(
                      POSTER_SHAPE,
                      "pointer-events-auto shadow-[0_20px_50px_-15px_rgb(0_0_0/0.9)] transition duration-300 hover:-translate-y-4 hover:border-primary",
                    )}
                  >
                    <PosterFace name={nominee.name} photoUrl={nominee.photo_url} />
                  </span>
                </motion.div>
              </div>
            );
          })
        )}
      </AnimatePresence>
    </Link>
  );
}
