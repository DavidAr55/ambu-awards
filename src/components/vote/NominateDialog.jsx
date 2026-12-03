import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { Loader2, Upload, UserPlus } from "lucide-react";
import { imageFileToDataUrl } from "@/lib/image-upload";
import { nominate } from "@/lib/server-fns";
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

const EMPTY = { name: "", reason: "", photo_url: "" };

export default function NominateDialog({ categoryId, disabled }) {
  const router = useRouter();
  const submit = useServerFn(nominate);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const set = (key) => (event) => setForm((previous) => ({ ...previous, [key]: event.target.value }));

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const photo_url = await imageFileToDataUrl(file);
      setForm((previous) => ({ ...previous, photo_url }));
    } catch {
      toast.error("No se pudo subir la foto");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      await submit({
        data: {
          categoryId,
          name: form.name,
          reason: form.reason,
          photoUrl: form.photo_url,
        },
      });
      toast.success("Nominado agregado a la boleta");
      setForm(EMPTY);
      setOpen(false);
      router.invalidate();
    } catch (error) {
      toast.error(error?.message || "No se pudo nominar");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" disabled={disabled}>
          <UserPlus className="mr-2 h-4 w-4" />
          Nominar a alguien
        </Button>
      </DialogTrigger>
      <DialogContent className="border-border/70 bg-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Nueva nominación</DialogTitle>
          <DialogDescription>
            Propón a un amigo para esta categoría. Quedan cuatro lugares por categoría.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-2 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nominee-name">Nombre</Label>
            <Input
              id="nominee-name"
              value={form.name}
              onChange={set("name")}
              placeholder="¿Quién se lo merece?"
              maxLength={60}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="nominee-reason">Razón (opcional)</Label>
            <Textarea
              id="nominee-reason"
              value={form.reason}
              onChange={set("reason")}
              placeholder="La evidencia que lo condena…"
              maxLength={180}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="nominee-photo">Foto (opcional)</Label>
            <label
              htmlFor="nominee-photo"
              className="flex cursor-pointer items-center gap-2 rounded-sm border border-dashed border-border/70 px-3 py-2.5 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {form.photo_url ? "Foto lista — cambiar" : "Subir una imagen"}
            </label>
            <input
              id="nominee-photo"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFile}
            />
          </div>

          <Button type="submit" disabled={saving || uploading} className="w-full">
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Agregar nominado
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}