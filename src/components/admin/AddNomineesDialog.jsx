import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { addNominees } from "@/lib/server-fns";
import { MAX_NOMINEES, MIN_NOMINEES } from "@/lib/nominees";
import NomineePicker from "@/components/nominee/NomineePicker";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// Nominates one or several people in an existing category.
export default function AddNomineesDialog({ category, trigger }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selected, setSelected] = useState([]);

  // A category with fewer than the minimum has to reach it in one go.
  const min = Math.max(1, MIN_NOMINEES - category.nominees.length);

  const submit = async (event) => {
    event.preventDefault();
    if (selected.length < min) {
      toast.error(min > 1 ? `Elige al menos ${min} personas` : "Elige a quién nominar");
      return;
    }
    setSaving(true);
    try {
      await addNominees({
        data: {
          categoryId: category.id,
          nominees: selected.map(({ userId, reason, photoUrl }) => ({ userId, reason, photoUrl })),
        },
      });
      toast.success(selected.length === 1 ? "Nominado agregado" : `${selected.length} nominados agregados`);
      setOpen(false);
      setSelected([]);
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
      <DialogContent className="max-h-[90dvh] grid-cols-[minmax(0,1fr)] overflow-y-auto [color-scheme:dark] border-border/70 bg-card sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Agregar nominados</DialogTitle>
          <DialogDescription>
            {category.emoji} {category.title}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="mt-2 space-y-4">
          <NomineePicker
            value={selected}
            onChange={setSelected}
            min={min}
            max={MAX_NOMINEES - category.nominees.length}
            nominees={category.nominees}
            onBusyChange={setUploading}
          />
          <Button type="submit" disabled={saving || uploading || selected.length < min} className="w-full">
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {selected.length > 1 ? `Nominar a ${selected.length} personas` : "Nominar"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
