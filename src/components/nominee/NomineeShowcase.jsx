import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import * as Dialog from "@radix-ui/react-dialog";
import confetti from "canvas-confetti";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { initials } from "./NomineeAvatar";

const GOLD = ["#e2c987", "#c4a054", "#9a7a35", "#f4ead3"];

const ARROW =
  "flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-primary/50 bg-black/60 text-primary transition hover:scale-110 hover:bg-primary hover:text-primary-foreground";

// Full-screen presentation of one nominee; arrows, keyboard and swipe move through the category.
// `renderAction(nominee)` replaces the link to the ballot, for pages where one can already vote.
export default function NomineeShowcase({ category, index, onIndexChange, renderAction }) {
  const open = index !== null;
  const nominees = category.nominees;
  const nominee = open ? nominees[index] : null;

  const move = (step) => onIndexChange((index + step + nominees.length) % nominees.length);

  // One burst from each side as the envelope opens.
  useEffect(() => {
    if (!open) return;
    const burst = { particleCount: 60, spread: 70, startVelocity: 55, colors: GOLD, zIndex: 100, disableForReducedMotion: true };
    confetti({ ...burst, angle: 60, origin: { x: 0, y: 0.8 } });
    confetti({ ...burst, angle: 120, origin: { x: 1, y: 0.8 } });
  }, [open]);

  const handleKeyDown = (event) => {
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  };

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onIndexChange(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/95 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          onKeyDown={handleKeyDown}
          className="fixed inset-0 z-50 overflow-y-auto overflow-x-hidden focus:outline-none"
        >
          {nominee && (
            <div className="relative isolate flex min-h-full flex-col items-center justify-center px-4 py-14">
              <div aria-hidden="true" className="showcase-rays pointer-events-none fixed left-1/2 top-1/2 -z-10 h-[160vmax] w-[160vmax]" />

              <Dialog.Title className="mb-4 text-center font-display text-lg italic text-primary">
                {category.emoji} {category.title}
              </Dialog.Title>

              <div className="flex w-full max-w-3xl items-center justify-center gap-6">
                <button type="button" onClick={() => move(-1)} aria-label="Nominado anterior" className={`${ARROW} hidden sm:flex`}>
                  <ChevronLeft className="h-6 w-6" />
                </button>

                <div className="w-full max-w-sm [perspective:1400px]">
                  <AnimatePresence mode="wait">
                    <motion.figure
                      key={nominee.id}
                      initial={{ opacity: 0, rotateY: 90, scale: 0.7 }}
                      animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                      exit={{ opacity: 0, rotateY: -90, scale: 0.7 }}
                      transition={{ type: "spring", stiffness: 190, damping: 20 }}
                      drag="x"
                      dragSnapToOrigin
                      dragConstraints={{ left: 0, right: 0 }}
                      onDragEnd={(_, info) => Math.abs(info.offset.x) > 80 && move(info.offset.x < 0 ? 1 : -1)}
                      className="touch-pan-y text-center"
                    >
                      <div className="relative mx-auto aspect-[3/4] max-h-[52dvh] overflow-hidden rounded-b-sm rounded-t-[999px] border-2 border-primary bg-card shadow-[0_0_90px_-10px_hsl(var(--primary)/0.65)]">
                        {nominee.photo_url ? (
                          <img src={nominee.photo_url} alt="" draggable={false} className="h-full w-full object-cover" />
                        ) : (
                          <span aria-hidden="true" className="flex h-full items-center justify-center font-display text-8xl italic text-primary">
                            {initials(nominee.name)}
                          </span>
                        )}
                      </div>
                      <figcaption>
                        <p className="gold-text mt-5 pb-1 font-display text-4xl leading-tight sm:text-5xl">{nominee.name}</p>
                        <Dialog.Description className={nominee.reason ? "mt-2 font-display text-lg italic text-foreground/85" : "sr-only"}>
                          {nominee.reason || `Nominado en ${category.title}`}
                        </Dialog.Description>
                      </figcaption>
                    </motion.figure>
                  </AnimatePresence>
                </div>

                <button type="button" onClick={() => move(1)} aria-label="Siguiente nominado" className={`${ARROW} hidden sm:flex`}>
                  <ChevronRight className="h-6 w-6" />
                </button>
              </div>

              <div className="mt-6 flex items-center gap-4">
                <button type="button" onClick={() => move(-1)} aria-label="Nominado anterior" className={`${ARROW} sm:hidden`}>
                  <ChevronLeft className="h-6 w-6" />
                </button>
                {renderAction ? (
                  renderAction(nominee)
                ) : (
                  <Link
                    to="/categories/$categoryId"
                    params={{ categoryId: category.id }}
                    className="rounded-sm bg-primary px-6 py-3 text-[15px] font-medium text-primary-foreground transition hover:scale-105"
                  >
                    Votar en esta categoría
                  </Link>
                )}
                <button type="button" onClick={() => move(1)} aria-label="Siguiente nominado" className={`${ARROW} sm:hidden`}>
                  <ChevronRight className="h-6 w-6" />
                </button>
              </div>
              <p className="mt-3 text-sm tabular-nums text-muted-foreground">
                {index + 1} de {nominees.length}
              </p>
            </div>
          )}
          <Dialog.Close className={`${ARROW} fixed right-4 top-4`} aria-label="Cerrar">
            <X className="h-5 w-5" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
