import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { saveCategory } from "@/lib/server-fns";
import { cn } from "@/lib/utils";
import { MAX_NOMINEES, MIN_NOMINEES } from "@/lib/nominees";
import NomineePicker from "@/components/nominee/NomineePicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import EmojiField from "./EmojiField";

const initialForm = (category, nextOrder) => ({
  title: category?.title || "",
  emoji: category?.emoji || "🏆",
  description: category?.description || "",
  order: category?.order ?? nextOrder,
});

// Editing is a single form. Creating adds a second step for the nominees,
// and nothing is saved until that step is confirmed.
export default function CategoryDialog({ category, nextOrder = 0, trigger }) {
  const router = useRouter();
  const editing = Boolean(category?.id);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(() => initialForm(category, nextOrder));
  const [nominees, setNominees] = useState([]);

  const set = (key) => (event) => setForm((previous) => ({ ...previous, [key]: event.target.value }));

  // A new category starts blank after saving, but survives an accidental close.
  const handleOpenChange = (next) => {
    if (next && editing) setForm(initialForm(category, nextOrder));
    if (next && !editing && !form.title) setForm(initialForm(null, nextOrder));
    setOpen(next);
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) {
      toast.error("Ponle nombre a la categoría");
      return;
    }
    if (!editing && step === 1) {
      setStep(2);
      return;
    }
    setSaving(true);
    try {
      await saveCategory({
        data: {
          id: category?.id,
          title: form.title.trim(),
          emoji: form.emoji,
          description: form.description,
          order: Number(form.order) || 0,
          nominees: editing
            ? undefined
            : nominees.map(({ userId, reason, photoUrl }) => ({ userId, reason, photoUrl })),
        },
      });
      toast.success(editing ? "Categoría actualizada" : "Categoría creada");
      setOpen(false);
      if (!editing) {
        setStep(1);
        setForm(initialForm(null, nextOrder + 1));
        setNominees([]);
      }
      router.invalidate();
    } catch (error) {
      toast.error(error?.message || "No se pudo guardar la categoría");
    } finally {
      setSaving(false);
    }
  };

  const submitLabel = () => {
    if (editing) return "Guardar";
    return step === 1 ? "Siguiente: nominados" : "Crear categoría";
  };

  const missingNominees = step === 2 && nominees.length < MIN_NOMINEES;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || <Button>Nueva categoría</Button>}
      </DialogTrigger>
      <DialogContent
        className={cn(
          "max-h-[90dvh] grid-cols-[minmax(0,1fr)] overflow-y-auto border-border/70 bg-card [color-scheme:dark]",
          step === 2 ? "sm:max-w-3xl" : "sm:max-w-lg",
        )}
      >
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            {editing ? "Editar categoría" : "Nueva categoría"}
          </DialogTitle>
          <DialogDescription className={editing ? "sr-only" : undefined}>
            {editing && "Cambia los datos de la categoría."}
            {!editing && step === 1 && "Paso 1 de 2: la categoría"}
            {!editing && step === 2 && `Paso 2 de 2: nominados para ${form.emoji} ${form.title.trim()}`}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="mt-2 space-y-4">
          {step === 1 ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="cat-title">Categoría</Label>
                <Input
                  id="cat-title"
                  value={form.title}
                  onChange={set("title")}
                  placeholder="El premio a la máxima flojera"
                  maxLength={60}
                  required
                />
              </div>
              <EmojiField
                value={form.emoji}
                onChange={(emoji) => setForm((previous) => ({ ...previous, emoji }))}
              />
              <div className="space-y-2">
                <Label htmlFor="cat-desc">Descripción</Label>
                <Textarea
                  id="cat-desc"
                  value={form.description}
                  onChange={set("description")}
                  placeholder="Se otorga a quien…"
                  rows={3}
                  maxLength={180}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cat-order">Orden</Label>
                <Input id="cat-order" type="number" min={0} value={form.order} onChange={set("order")} />
              </div>
            </>
          ) : (
            <NomineePicker
              value={nominees}
              onChange={setNominees}
              min={MIN_NOMINEES}
              max={MAX_NOMINEES}
              onBusyChange={setUploading}
            />
          )}
          <div className="flex gap-2">
            {step === 2 && (
              <Button type="button" variant="outline" onClick={() => setStep(1)} disabled={saving || uploading}>
                Atrás
              </Button>
            )}
            <Button type="submit" disabled={saving || uploading || missingNominees} className="flex-1">
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {submitLabel()}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
