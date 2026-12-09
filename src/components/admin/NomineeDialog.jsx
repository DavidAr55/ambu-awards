import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Camera, Crop, Trash2 } from "lucide-react";
import { getUsers, updateNominee } from "@/lib/api-fns";
import PhotoCropper from "@/components/nominee/PhotoCropper";
import PhotoDrop from "@/components/nominee/PhotoDrop";
import { loadImageUrl } from "@/lib/image-upload";
import { POSTER_SHAPE, PosterFace } from "@/components/nominee/NomineePoster";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import FormDialog, { Field } from "./FormDialog";

const initialForm = (nominee) => ({
  name: nominee.name,
  reason: nominee.reason || "",
  photoUrl: nominee.photo_url || "",
});

// Edits the ballot name, reason and photo of a nominee, next to the poster everyone will see.
export default function NomineeDialog({ nominee, trigger }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [adjusting, setAdjusting] = useState(null);
  const [form, setForm] = useState(() => initialForm(nominee));
  const { data } = useQuery({ queryKey: ["users"], queryFn: () => getUsers(), enabled: open });
  const fullName = data?.users.find((user) => user.id === nominee.user_id)?.full_name;

  const set = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));

  const saved = initialForm(nominee);
  const changed = Object.keys(saved).some((key) => saved[key] !== form[key]);
  // A guest has no name of their own to fall back on.
  const missingName = nominee.guest && !form.name.trim();

  // Reopening always starts from what is saved.
  const handleOpenChange = (next) => {
    if (next) setForm(initialForm(nominee));
    setOpen(next);
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await updateNominee({ data: { id: nominee.id, ...form } });
      toast.success("Nominado actualizado");
      setOpen(false);
      router.invalidate();
    } catch (error) {
      toast.error(error?.message || "No se pudo guardar");
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={handleOpenChange}
      trigger={trigger}
      title="Editar nominado"
      description={nominee.guest ? "Invitado, sin número de empleado" : (fullName ?? nominee.name)}
      onSubmit={save}
      submitLabel="Guardar cambios"
      saving={saving}
      disabled={uploading || !changed || missingName}
      className="sm:max-w-2xl"
    >
      <div className="grid gap-6 sm:grid-cols-[13rem_minmax(0,1fr)]">
        <div className="mx-auto w-48 text-center sm:w-full">
          <PhotoDrop
            id="nom-photo"
            label={form.photoUrl ? "Cambiar foto" : "Subir foto"}
            onChange={(photoUrl) => set("photoUrl", photoUrl)}
            onBusyChange={setUploading}
            className={POSTER_SHAPE}
          >
            <PosterFace name={form.name || fullName || nominee.name} reason={form.reason} photoUrl={form.photoUrl} />
          </PhotoDrop>
          <p className="mt-2 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
            <Camera aria-hidden="true" className="h-3.5 w-3.5" /> Toca o arrastra una foto
          </p>
          {form.photoUrl && (
            <button
              type="button"
              onClick={async () => setAdjusting(await loadImageUrl(form.photoUrl))}
              className="mt-1 flex w-full items-center justify-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              <Crop aria-hidden="true" className="h-3.5 w-3.5" /> Ajustar encuadre
            </button>
          )}
          {form.photoUrl && (
            <button
              type="button"
              onClick={() => set("photoUrl", "")}
              className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-destructive"
            >
              <Trash2 aria-hidden="true" className="h-3.5 w-3.5" /> Quitar foto
            </button>
          )}
        </div>

        <div className="space-y-5">
          <Field
            id="nom-name"
            label="Nombre en la boleta"
            value={form.name}
            max={60}
            hint={
              fullName && form.name !== fullName ? (
                <button type="button" onClick={() => set("name", fullName.slice(0, 60))} className="text-primary underline-offset-4 hover:underline">
                  Usar su nombre completo
                </button>
              ) : (
                nominee.guest ? "Obligatorio para un invitado." : "Puede ser un apodo."
              )
            }
          >
            <Input
              id="nom-name"
              value={form.name}
              onChange={(event) => set("name", event.target.value)}
              maxLength={60}
              placeholder={nominee.guest ? "Nombre del invitado" : "Vacío: su nombre completo"}
              required={nominee.guest}
              aria-invalid={missingName}
              className="h-11"
            />
          </Field>
          <Field id="nom-reason" label="Razón de la nominación" value={form.reason} max={180}>
            <Textarea
              id="nom-reason"
              value={form.reason}
              onChange={(event) => set("reason", event.target.value)}
              rows={4}
              maxLength={180}
              placeholder="Por dormir 14 horas seguidas…"
            />
          </Field>
        </div>
      </div>
      {adjusting && (
        <PhotoCropper
          image={adjusting}
          onCancel={() => setAdjusting(null)}
          onConfirm={(photoUrl) => {
            set("photoUrl", photoUrl);
            setAdjusting(null);
          }}
        />
      )}
    </FormDialog>
  );
}
