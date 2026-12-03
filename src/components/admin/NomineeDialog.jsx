import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";
import { imageFileToDataUrl } from "@/lib/image-upload";
import { saveNominee } from "@/lib/server-fns";
import UserSelect from "@/components/nominee/UserSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function NomineeDialog({ categoryId, nominee, nominees, nextOrder = 0, trigger }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    userId: null,
    reason: nominee?.reason || "",
    photo_url: nominee?.photo_url || "",
  });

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

  const save = async (event) => {
    event.preventDefault();
    if (!nominee?.id && !form.userId) {
      toast.error("Elige a quién nominar");
      return;
    }
    setSaving(true);
    const payload = {
      reason: form.reason,
      photo_url: form.photo_url,
    };
    try {
      await saveNominee({
        data: {
          id: nominee?.id,
          categoryId,
          userId: form.userId ?? undefined,
          reason: payload.reason,
          photoUrl: payload.photo_url,
          order: nextOrder,
        },
      });
      toast.success(nominee?.id ? "Nominado actualizado" : "Nominado agregado");
      setOpen(false);
      if (!nominee?.id) setForm({ userId: null, reason: "", photo_url: "" });
      router.invalidate();
    } catch (error) {
      toast.error(error?.message || "No se pudo guardar");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || <Button variant="outline">Agregar nominado</Button>}
      </DialogTrigger>
      <DialogContent className="border-border/70 bg-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            {nominee?.id ? "Editar nominado" : "Nuevo nominado"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={save} className="mt-2 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nom-user">Persona</Label>
            {nominee?.id ? (
              <p className="text-[15px] text-foreground">{nominee.name}</p>
            ) : (
              <UserSelect
                id="nom-user"
                value={form.userId}
                onChange={(userId) => setForm((previous) => ({ ...previous, userId }))}
                nominees={nominees}
              />
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="nom-reason">Razón</Label>
            <Textarea
              id="nom-reason"
              value={form.reason}
              onChange={set("reason")}
              rows={3}
              maxLength={180}
              placeholder="Por dormir 14 horas seguidas…"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="nom-photo">Foto</Label>
            <label
              htmlFor="nom-photo"
              className="flex cursor-pointer items-center gap-2 rounded-sm border border-dashed border-border/70 px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {form.photo_url ? "Foto lista — cambiar" : "Subir una imagen"}
            </label>
            <input id="nom-photo" type="file" accept="image/*" className="hidden" onChange={handleFile} />
          </div>
          <Button type="submit" disabled={saving || uploading} className="w-full">
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Guardar
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}