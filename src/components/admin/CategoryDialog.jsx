import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { saveCategory } from "@/lib/server-fns";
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

export default function CategoryDialog({ category, nextOrder = 0, trigger }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: category?.title || "",
    emoji: category?.emoji || "🏆",
    description: category?.description || "",
    order: category?.order ?? nextOrder,
  });

  const set = (key) => (event) => setForm((previous) => ({ ...previous, [key]: event.target.value }));

  const save = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      emoji: form.emoji || "🏆",
      description: form.description,
      order: Number(form.order) || 0,
    };
    try {
      await saveCategory({ data: { ...payload, id: category?.id } });
      toast.success(category?.id ? "Categoría actualizada" : "Categoría creada");
      setOpen(false);
      router.invalidate();
    } catch (error) {
      toast.error(error?.message || "No se pudo guardar la categoría");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || <Button>Nueva categoría</Button>}
      </DialogTrigger>
      <DialogContent className="border-border/70 bg-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            {category?.id ? "Editar categoría" : "Nueva categoría"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={save} className="mt-2 space-y-4">
          <div className="grid grid-cols-[5rem_1fr] gap-3">
            <div className="space-y-2">
              <Label htmlFor="cat-emoji">Emoji</Label>
              <Input id="cat-emoji" value={form.emoji} onChange={set("emoji")} maxLength={4} className="text-center" />
            </div>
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
          </div>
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
            <Input id="cat-order" type="number" value={form.order} onChange={set("order")} />
          </div>
          <Button type="submit" disabled={saving} className="w-full">
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Guardar
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}