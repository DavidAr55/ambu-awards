import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, Search, TriangleAlert, X } from "lucide-react";
import { getUsers } from "@/lib/api-fns";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { RECOMMENDED_NOMINEES } from "@/lib/nominees";
import NomineeAvatar from "./NomineeAvatar";
import PhotoButton from "./PhotoButton";

// Ignores case and accents, so "lomeli" finds "Lomelí".
const normalize = (text) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

// Searches the registered users and selects several of them, each with an optional reason and photo.
// `value` is a list of { userId, name, reason, photoUrl }.
export default function NomineePicker({ value, onChange, min = 0, nominees = [], onBusyChange }) {
  const [search, setSearch] = useState("");
  const { data, error, isPending } = useQuery({ queryKey: ["users"], queryFn: () => getUsers() });

  const taken = new Set(nominees.map((nominee) => nominee.user_id));
  const selected = new Set(value.map((nominee) => nominee.userId));
  const words = normalize(search).split(/\s+/).filter(Boolean);
  const matches = (data?.users ?? []).filter(
    (user) => !taken.has(user.id) && words.every((word) => normalize(user.full_name).includes(word)),
  );
  const total = nominees.length + value.length;

  const toggle = (user) => {
    if (selected.has(user.id)) {
      onChange((current) => current.filter((nominee) => nominee.userId !== user.id));
    } else {
      onChange((current) => [...current, { userId: user.id, name: user.full_name, reason: "", photoUrl: "" }]);
      setSearch("");
    }
  };

  const update = (userId, changes) =>
    onChange((current) =>
      current.map((nominee) => (nominee.userId === userId ? { ...nominee, ...changes } : nominee)),
    );

  const handleKeyDown = (event) => {
    if (event.key !== "Enter") return;
    // Enter picks the only match instead of submitting the form.
    event.preventDefault();
    if (words.length && matches.length === 1 && !selected.has(matches[0].id)) toggle(matches[0]);
  };

  if (error) return <p className="text-sm text-destructive">{error.message}</p>;

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Buscar persona"
            placeholder="Buscar por nombre…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={handleKeyDown}
            className="bg-background/60 pl-9"
          />
        </div>

        <p aria-live="polite" className="text-sm text-muted-foreground">
          {value.length} seleccionado{value.length === 1 ? "" : "s"}
          {value.length < min && ` — elige al menos ${min}`}
        </p>

        {total > RECOMMENDED_NOMINEES && (
          <p role="status" className="flex gap-2 rounded-sm border border-primary/40 bg-primary/10 px-3 py-2 text-sm text-primary">
            <TriangleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            La categoría quedará con {total} nominados, más de los {RECOMMENDED_NOMINEES} recomendados. Puedes continuar.
          </p>
        )}

        <ul className="h-48 overflow-y-auto md:h-[23rem] rounded-sm border border-border/70 bg-background/40 p-1">
          {matches.map((user) => {
            const checked = selected.has(user.id);
            return (
              <li key={user.id}>
                <button
                  type="button"
                  aria-pressed={checked}
                  onClick={() => toggle(user)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-sm px-2 py-2 text-left text-[15px] text-foreground transition-colors hover:bg-primary/10",
                    checked && "bg-primary/10",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border border-primary/50",
                      checked && "bg-primary text-primary-foreground",
                    )}
                  >
                    {checked && <Check className="h-3 w-3" />}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{user.full_name}</span>
                </button>
              </li>
            );
          })}
          {matches.length === 0 && (
            <li className="px-2 py-6 text-center text-sm text-muted-foreground">
              {isPending ? "Cargando…" : "Nadie coincide con la búsqueda"}
            </li>
          )}
        </ul>
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        {value.map((nominee) => (
          <div key={nominee.userId} className="space-y-2 rounded-sm border border-primary/30 bg-background/40 p-2.5">
            <div className="flex items-center gap-3">
              <NomineeAvatar name={nominee.name} photoUrl={nominee.photoUrl} size="sm" />
              <p className="min-w-0 flex-1 truncate text-[15px] text-foreground">{nominee.name}</p>
              <button
                type="button"
                aria-label={`Quitar a ${nominee.name}`}
                onClick={() => toggle({ id: nominee.userId })}
                className="rounded-sm p-1 text-muted-foreground transition-colors hover:text-destructive"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex gap-2">
              <Input
                aria-label={`Razón para nominar a ${nominee.name}`}
                placeholder="Razón (opcional)"
                value={nominee.reason}
                onChange={(event) => update(nominee.userId, { reason: event.target.value })}
                onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
                maxLength={180}
                className="min-w-0 flex-1 bg-background/60"
              />
              <PhotoButton
                id={`photo-${nominee.userId}`}
                label={nominee.photoUrl ? "Cambiar" : "Foto"}
                onChange={(photoUrl) => update(nominee.userId, { photoUrl })}
                onBusyChange={onBusyChange}
                className="h-9 shrink-0 py-0"
              />
            </div>
          </div>
        ))}
        {value.length === 0 && (
          <p className="flex flex-1 items-center justify-center rounded-sm border border-dashed border-border/70 px-4 py-8 text-center text-sm text-muted-foreground">
            Marca a las personas en la lista; aquí podrás agregar su razón y foto.
          </p>
        )}
      </div>
    </div>
  );
}
