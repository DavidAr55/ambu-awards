import { lazy, Suspense, useState } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

// The picker and its data are only downloaded when someone opens it.
const EmojiPicker = lazy(() => import("emoji-picker-react"));
const loadSpanishEmojis = () => import("emoji-picker-react/data/emojis-es-mx");

const SUGGESTIONS = ["🏆", "👑", "😴", "⏰", "😂", "🍕", "☕", "🎤", "💃", "🤓", "💻", "🔥"];

const LABELS = {
  searchPlaceholder: "Buscar emoji…",
  searchLabel: "Buscar emoji",
  searchClear: "Borrar búsqueda",
  searchResultsNone: "Sin resultados",
  searchResultsOne: "1 resultado",
  searchResultsMany: "%n resultados",
  categoryNavigation: "Categorías de emojis",
  loading: "Cargando…",
  loadingError: "No se pudieron cargar los emojis",
  retryLoading: "Reintentar",
};

const loading = <p className="py-8 text-center text-sm text-muted-foreground">Cargando emojis…</p>;

// The suggestions keep their place when one is picked; the chosen emoji shows in the preview above.
export default function EmojiField({ value, onChange }) {
  const [open, setOpen] = useState(false);

  const choose = (emoji) => {
    onChange(emoji);
    setOpen(false);
  };

  return (
    <div className="space-y-2">
      <Label>Emoji</Label>
      <div className="flex flex-wrap gap-1.5">
        {SUGGESTIONS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            aria-label={`Usar ${emoji}`}
            aria-pressed={emoji === value}
            onClick={() => choose(emoji)}
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-sm border border-border text-xl transition hover:scale-110 hover:border-primary/60",
              emoji === value && "border-primary bg-primary/20",
            )}
          >
            {emoji}
          </button>
        ))}
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
          className="h-11 rounded-sm border border-dashed border-input px-3 text-sm text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground"
        >
          {open ? "Cerrar" : "Ver todos"}
        </button>
      </div>
      {open && (
        <Suspense fallback={loading}>
          <EmojiPicker
            colorScheme="dark"
            emojiStyle="native"
            emojiData={loadSpanishEmojis}
            labels={LABELS}
            previewConfig={{ showPreview: false }}
            width="100%"
            height={340}
            autoFocusSearch={false}
            onEmojiClick={({ emoji }) => choose(emoji)}
          />
        </Suspense>
      )}
    </div>
  );
}
