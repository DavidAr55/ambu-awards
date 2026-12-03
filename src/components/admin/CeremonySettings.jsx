import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { saveCeremony } from "@/lib/server-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function toInput(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function CeremonySettings({ ceremony }) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: ceremony?.title || "Los Felix Awords 2026",
    tagline: ceremony?.tagline || "",
    venue: ceremony?.venue || "",
    event_date: toInput(ceremony?.event_date),
    voting_open: ceremony?.voting_open !== false,
    revealed: !!ceremony?.revealed,
    results_mode: ceremony?.results_mode || "sealed",
  });
  const [saving, setSaving] = useState(false);

  const set = (key) => (event) => setForm((previous) => ({ ...previous, [key]: event.target.value }));

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      title: form.title.trim() || "Los Felix Awords 2026",
      tagline: form.tagline,
      venue: form.venue,
      event_date: form.event_date ? new Date(form.event_date).toISOString() : new Date().toISOString(),
      voting_open: form.voting_open,
      revealed: form.revealed,
      results_mode: form.results_mode,
    };
    try {
      await saveCeremony({ data: payload });
      toast.success("Ajustes de la gala guardados");
      router.invalidate();
    } catch (error) {
      toast.error(error?.message || "No se pudo guardar");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="rounded-sm border border-primary/25 card-gold p-6">
      <h2 className="font-display text-2xl text-foreground">La gala</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Nombre, fecha y cómo se comportan los resultados.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="ceremony-title">Título</Label>
          <Input id="ceremony-title" value={form.title} onChange={set("title")} maxLength={60} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ceremony-date">Fecha y hora de la presentación</Label>
          <Input
            id="ceremony-date"
            type="datetime-local"
            value={form.event_date}
            onChange={set("event_date")}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ceremony-tagline">Frase de portada</Label>
          <Input id="ceremony-tagline" value={form.tagline} onChange={set("tagline")} maxLength={140} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ceremony-venue">Lugar</Label>
          <Input id="ceremony-venue" value={form.venue} onChange={set("venue")} maxLength={80} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Resultados</Label>
          <Select
            value={form.results_mode}
            onValueChange={(value) => setForm((previous) => ({ ...previous, results_mode: value }))}
          >
            <SelectTrigger className="bg-background/60">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-border/70 bg-card">
              <SelectItem value="sealed">Sorpresa hasta la ceremonia</SelectItem>
              <SelectItem value="count_only">Solo cuántos han votado</SelectItem>
              <SelectItem value="live">Resultados en vivo</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-6 space-y-4 border-t border-border/50 pt-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-foreground">Votación abierta</p>
            <p className="text-sm text-muted-foreground">Si la apagas, nadie puede cambiar su voto.</p>
          </div>
          <Switch
            checked={form.voting_open}
            onCheckedChange={(checked) => setForm((previous) => ({ ...previous, voting_open: checked }))}
          />
        </div>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-foreground">Sobres abiertos</p>
            <p className="text-sm text-muted-foreground">
              Al activarlo, los resultados se revelan a todas las personas.
            </p>
          </div>
          <Switch
            checked={form.revealed}
            onCheckedChange={(checked) => setForm((previous) => ({ ...previous, revealed: checked }))}
          />
        </div>
      </div>

      <Button type="submit" disabled={saving} className="mt-6">
        {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
        Guardar ajustes
      </Button>
    </form>
  );
}