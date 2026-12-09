import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { saveCategory } from "@/lib/api-fns";
import { cn } from "@/lib/utils";
import { hasUnnamedGuest, MIN_NOMINEES } from "@/lib/nominees";
import NomineePicker from "@/components/nominee/NomineePicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import EmojiField from "./EmojiField";
import FormDialog, { Field } from "./FormDialog";

const initialForm = (category) => ({
  title: category?.title || "",
  emoji: category?.emoji || "🏆",
  description: category?.description || "",
});

const STEPS = ["La categoría", "Los nominados"];

// Editing is a single form. Creating adds a second step for the nominees,
// and nothing is saved until that step is confirmed.
// `order` is the position on the ballot, which is changed by dragging in the list.
export default function CategoryDialog({ category, order = 0, trigger }) {
  const router = useRouter();
  const editing = Boolean(category?.id);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(() => initialForm(category));
  const [nominees, setNominees] = useState([]);

  const set = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));

  // A new category starts blank after saving, but survives an accidental close.
  const handleOpenChange = (next) => {
    if (next && editing) setForm(initialForm(category));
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
          order,
          nominees: editing
            ? undefined
            : nominees.map(({ userId, name, reason, photoUrl }) => ({ userId, name, reason, photoUrl })),
        },
      });
      toast.success(editing ? "Categoría actualizada" : "Categoría creada");
      setOpen(false);
      if (!editing) {
        setStep(1);
        setForm(initialForm(null));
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
    if (editing) return "Guardar cambios";
    return step === 1 ? "Siguiente: nominados" : "Crear categoría";
  };

  const missingNominees = step === 2 && (nominees.length < MIN_NOMINEES || hasUnnamedGuest(nominees));

  return (
    <FormDialog
      open={open}
      onOpenChange={handleOpenChange}
      trigger={trigger || <Button>Nueva categoría</Button>}
      title={editing ? "Editar categoría" : "Nueva categoría"}
      description={
        step === 2 ? `${form.emoji} ${form.title.trim()}` : "Así se verá en la página de nominados."
      }
      onSubmit={submit}
      submitLabel={submitLabel()}
      saving={saving}
      disabled={uploading || !form.title.trim() || missingNominees}
      secondary={
        step === 2 ? (
          <Button type="button" variant="outline" className="h-11" onClick={() => setStep(1)} disabled={saving || uploading}>
            Atrás
          </Button>
        ) : undefined
      }
      className={step === 2 ? "sm:max-w-3xl" : "sm:max-w-lg"}
    >
      {!editing && (
        <ol className="mb-5 grid grid-cols-2 gap-2">
          {STEPS.map((label, index) => (
            <li
              key={label}
              aria-current={step === index + 1 ? "step" : undefined}
              className={cn(
                "border-t-2 pt-1.5 text-sm transition-colors",
                step > index ? "border-primary text-foreground" : "border-border text-muted-foreground",
              )}
            >
              {index + 1}. {label}
            </li>
          ))}
        </ol>
      )}

      {step === 1 ? (
        <div className="space-y-5">
          <div className="rounded-sm border border-primary/25 bg-background px-4 py-6 text-center">
            <span key={form.emoji} aria-hidden="true" className="inline-block text-5xl duration-300 animate-in zoom-in-50 spin-in-12">
              {form.emoji}
            </span>
            <p className={cn("mt-2 break-words font-display text-3xl leading-tight", form.title ? "gold-text pb-1" : "text-muted-foreground")}>
              {form.title || "Nombre de la categoría"}
            </p>
          </div>
          <Field id="cat-title" label="Nombre" value={form.title} max={60}>
            <Input
              id="cat-title"
              value={form.title}
              onChange={(event) => set("title", event.target.value)}
              placeholder="El premio a la máxima flojera"
              maxLength={60}
              className="h-11"
              required
            />
          </Field>
          <EmojiField value={form.emoji} onChange={(emoji) => set("emoji", emoji)} />
          <Field id="cat-desc" label="Descripción (opcional)" value={form.description} max={180}>
            <Textarea
              id="cat-desc"
              value={form.description}
              onChange={(event) => set("description", event.target.value)}
              placeholder="Se otorga a quien…"
              rows={3}
              maxLength={180}
            />
          </Field>
        </div>
      ) : (
        <NomineePicker value={nominees} onChange={setNominees} min={MIN_NOMINEES} onBusyChange={setUploading} />
      )}
    </FormDialog>
  );
}
