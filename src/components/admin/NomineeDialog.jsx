import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { updateNominee } from "@/lib/api-fns";
import PhotoButton from "@/components/nominee/PhotoButton";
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

// Edits the ballot name, reason and photo of a nominee.
export default function NomineeDialog({ nominee, trigger }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [name, setName] = useState(nominee.name);
  const [reason, setReason] = useState(nominee.reason || "");
  const [photoUrl, setPhotoUrl] = useState(nominee.photo_url || "");

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await updateNominee({ data: { id: nominee.id, name, reason, photoUrl } });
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
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="border-border/70 bg-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Editar nominado</DialogTitle>
          <DialogDescription>{nominee.name}</DialogDescription>
        </DialogHeader>
        <form onSubmit={save} className="mt-2 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nom-name">Nombre en la boleta</Label>
            <Input
              id="nom-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={60}
              placeholder="Vacío: su nombre completo"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="nom-reason">Razón</Label>
            <Textarea
              id="nom-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              rows={3}
              maxLength={180}
              placeholder="Por dormir 14 horas seguidas…"
            />
          </div>
          <PhotoButton id="nom-photo" hasPhoto={Boolean(photoUrl)} onChange={setPhotoUrl} onBusyChange={setUploading} />
          <Button type="submit" disabled={saving || uploading} className="w-full">
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Guardar
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
