import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { addNominees } from "@/lib/api-fns";
import { hasUnnamedGuest, MIN_NOMINEES } from "@/lib/nominees";
import NomineePicker from "@/components/nominee/NomineePicker";
import FormDialog from "./FormDialog";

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
          nominees: selected.map(({ userId, name, reason, photoUrl }) => ({ userId, name, reason, photoUrl })),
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
    <FormDialog
      open={open}
      onOpenChange={setOpen}
      trigger={trigger}
      title="Agregar nominados"
      description={`${category.emoji} ${category.title}`}
      onSubmit={submit}
      submitLabel={selected.length > 1 ? `Nominar a ${selected.length} personas` : "Nominar"}
      saving={saving}
      disabled={uploading || selected.length < min || hasUnnamedGuest(selected)}
      className="sm:max-w-3xl"
    >
      <NomineePicker
        value={selected}
        onChange={setSelected}
        min={min}
        nominees={category.nominees}
        onBusyChange={setUploading}
      />
    </FormDialog>
  );
}
