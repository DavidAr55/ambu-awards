import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { Check, EyeOff } from "lucide-react";
import { clearSurpriseWinner, setSurpriseWinner } from "@/lib/api-fns";
import { hasUnnamedGuest } from "@/lib/nominees";
import { cn } from "@/lib/utils";
import NomineePicker from "@/components/nominee/NomineePicker";
import { POSTER_SHAPE, PosterFace } from "@/components/nominee/NomineePoster";
import { Button } from "@/components/ui/button";
import FormDialog from "./FormDialog";

const MODES = [
  { value: "ballot", label: "De la boleta" },
  { value: "off", label: "Fuera de la boleta" },
];

// Starts from the saved winner, if there is one.
const initialState = (winner) => ({
  mode: winner && !winner.on_ballot ? "off" : "ballot",
  nomineeId: winner?.on_ballot ? winner.id : null,
  offBallot:
    winner && !winner.on_ballot
      ? [{ key: winner.id, userId: winner.user_id, fullName: winner.guest ? "" : winner.name, name: winner.name, reason: winner.reason, photoUrl: winner.photo_url }]
      : [],
});

// Fixes who wins a category whatever the votes say: one of its nominees, or someone who is not on the
// ballot at all (a person or a guest). Nobody else sees it until the results are revealed.
export default function SurpriseWinnerDialog({ category, trigger }) {
  const router = useRouter();
  const winner = category.surpriseWinner;
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [state, setState] = useState(() => initialState(winner));
  const { mode, nomineeId, offBallot } = state;

  const set = (changes) => setState((previous) => ({ ...previous, ...changes }));

  const handleOpenChange = (next) => {
    if (next) setState(initialState(winner));
    setOpen(next);
  };

  const run = async (action, message) => {
    setSaving(true);
    try {
      await action();
      toast.success(message);
      setOpen(false);
      router.invalidate();
    } catch (error) {
      toast.error(error?.message || "No se pudo guardar");
    } finally {
      setSaving(false);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    const [entry] = offBallot;
    run(
      () =>
        setSurpriseWinner({
          data:
            mode === "ballot"
              ? { categoryId: category.id, nomineeId }
              : {
                  categoryId: category.id,
                  nominee: { userId: entry.userId, name: entry.name, reason: entry.reason, photoUrl: entry.photoUrl },
                },
        }),
      "Ganador sorpresa guardado",
    );
  };

  const ready = mode === "ballot" ? Boolean(nomineeId) : offBallot.length === 1 && !hasUnnamedGuest(offBallot);

  return (
    <FormDialog
      open={open}
      onOpenChange={handleOpenChange}
      trigger={trigger}
      title="Ganador sorpresa"
      description={`${category.emoji} ${category.title}`}
      onSubmit={submit}
      submitLabel="Fijar ganador"
      saving={saving}
      disabled={uploading || !ready}
      secondary={
        winner ? (
          <Button
            type="button"
            variant="outline"
            className="h-11 text-destructive"
            disabled={saving || uploading}
            onClick={() => run(() => clearSurpriseWinner({ data: { categoryId: category.id } }), "Ahora deciden los votos")}
          >
            Quitar
          </Button>
        ) : undefined
      }
      className={mode === "off" ? "sm:max-w-3xl" : "sm:max-w-2xl"}
    >
      <p className="mb-4 flex gap-2 rounded-sm border border-primary/30 bg-primary/5 px-3 py-2 text-sm text-muted-foreground">
        <EyeOff aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        Al abrir los sobres gana esta persona, sin importar los votos. Solo la organización lo sabe hasta entonces.
      </p>

      <div role="radiogroup" aria-label="De dónde sale el ganador" className="mb-5 grid grid-cols-2 gap-1 rounded-sm border border-border p-1">
        {MODES.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={mode === option.value}
            onClick={() => set({ mode: option.value })}
            className={cn(
              "rounded-sm px-3 py-2 text-sm transition-colors",
              mode === option.value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      {mode === "ballot" ? (
        <ul role="radiogroup" aria-label="Nominado ganador" className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {category.nominees.map((nominee) => {
            const selected = nomineeId === nominee.id;
            return (
              <li key={nominee.id}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={nominee.name}
                  onClick={() => set({ nomineeId: nominee.id })}
                  className={cn(
                    POSTER_SHAPE,
                    "transition",
                    selected ? "border-2 border-primary ring-2 ring-primary/40" : "opacity-70 hover:opacity-100",
                  )}
                >
                  <PosterFace name={nominee.name} photoUrl={nominee.photo_url} />
                  {selected && (
                    <span className="absolute left-1/2 top-4 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="h-4 w-4" />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <>
          <p className="mb-3 text-sm text-muted-foreground">
            No aparece en la boleta ni se puede votar por esta persona: es la sorpresa de la noche.
          </p>
          <NomineePicker
            single
            value={offBallot}
            onChange={(update) => setState((previous) => ({ ...previous, offBallot: update(previous.offBallot) }))}
            onBusyChange={setUploading}
          />
        </>
      )}
    </FormDialog>
  );
}
