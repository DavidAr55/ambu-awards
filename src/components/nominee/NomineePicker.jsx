import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Camera, Plus, Search, TriangleAlert, UserPlus, X } from "lucide-react";
import { getUsers } from "@/lib/api-fns";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { RECOMMENDED_NOMINEES } from "@/lib/nominees";
import PhotoDrop from "./PhotoDrop";

// Ignores case and accents, so "lomeli" finds "Lomelí".
const normalize = (text) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

// Distinguishes entries: the same person can be picked more than once.
let entryCount = 0;

// Searches the registered users and builds a list of entries, each with an optional ballot name,
// reason and photo. Guests, people without an employee number, are added by name and have a null userId.
// `value` is a list of { key, userId, fullName, name, reason, photoUrl }.
// With `single`, picking someone replaces the current entry instead of adding another.
export default function NomineePicker({ value, onChange, min = 0, nominees = [], onBusyChange, single = false }) {
  const [search, setSearch] = useState("");
  const { data, error, isPending } = useQuery({ queryKey: ["users"], queryFn: () => getUsers() });

  // How many entries each person already has, saved or being added.
  const times = new Map();
  for (const userId of [...nominees.map((nominee) => nominee.user_id), ...value.map((nominee) => nominee.userId)]) {
    if (userId === null) continue;
    times.set(userId, (times.get(userId) ?? 0) + 1);
  }
  const words = normalize(search).split(/\s+/).filter(Boolean);
  const matches = (data?.users ?? []).filter(
    (user) => words.every((word) => normalize(user.full_name).includes(word)),
  );
  const total = nominees.length + value.length;

  const add = (user) => {
    entryCount += 1;
    const entry = { key: entryCount, userId: user.id, fullName: user.full_name, name: "", reason: "", photoUrl: "" };
    onChange((current) => (single ? [entry] : [...current, entry]));
    setSearch("");
  };

  // What was typed in the search becomes the guest's name.
  const addGuest = () => {
    entryCount += 1;
    const entry = { key: entryCount, userId: null, fullName: "", name: search.trim().slice(0, 60), reason: "", photoUrl: "" };
    onChange((current) => (single ? [entry] : [...current, entry]));
    setSearch("");
  };

  const remove = (key) => onChange((current) => current.filter((nominee) => nominee.key !== key));

  const update = (key, changes) =>
    onChange((current) => current.map((nominee) => (nominee.key === key ? { ...nominee, ...changes } : nominee)));

  const handleKeyDown = (event) => {
    if (event.key !== "Enter") return;
    // Enter picks the only match instead of submitting the form.
    event.preventDefault();
    if (words.length && matches.length === 1) add(matches[0]);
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

        {!single && (
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {value.length} seleccionado{value.length === 1 ? "" : "s"}
            {value.length < min && ` — elige al menos ${min}`}
          </p>
        )}

        {!single && total > RECOMMENDED_NOMINEES && (
          <p role="status" className="flex gap-2 rounded-sm border border-primary/40 bg-primary/10 px-3 py-2 text-sm text-primary">
            <TriangleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            La categoría quedará con {total} nominados, más de los {RECOMMENDED_NOMINEES} recomendados. Puedes continuar.
          </p>
        )}

        <ul className="h-48 overflow-y-auto md:h-[20rem] rounded-sm border border-border/70 bg-background/40 p-1">
          {matches.map((user) => {
            const count = times.get(user.id) ?? 0;
            return (
              <li key={user.id}>
                <button
                  type="button"
                  aria-label={`Agregar a ${user.full_name}${count ? `, ya aparece ${count} ${count === 1 ? "vez" : "veces"}` : ""}`}
                  onClick={() => add(user)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-sm px-2 py-2 text-left text-[15px] text-foreground transition-colors hover:bg-primary/10",
                    count > 0 && "bg-primary/10",
                  )}
                >
                  <Plus aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                  <span className="min-w-0 flex-1 truncate">{user.full_name}</span>
                  {count > 0 && <span className="text-sm tabular-nums text-primary">×{count}</span>}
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

        <button
          type="button"
          onClick={addGuest}
          className="flex w-full items-center gap-3 rounded-sm border border-dashed border-primary/40 px-3 py-2.5 text-left text-[15px] text-primary transition-colors hover:bg-primary/10"
        >
          <UserPlus aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">
            {search.trim() ? `Agregar a «${search.trim()}» como invitado` : "Agregar un invitado"}
          </span>
        </button>
        <p className="-mt-1 text-xs text-muted-foreground">Invitados: gente de fuera, sin número de empleado.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        {value.map((nominee) => (
          <div key={nominee.key} className="flex gap-3 rounded-sm border border-primary/30 bg-background/40 p-2.5 duration-300 animate-in fade-in-0 slide-in-from-left-4">
            <PhotoDrop
              id={`photo-${nominee.key}`}
              label={`${nominee.photoUrl ? "Cambiar" : "Subir"} foto de ${nominee.name || nominee.fullName || "el invitado"}`}
              onChange={(photoUrl) => update(nominee.key, { photoUrl })}
              onBusyChange={onBusyChange}
              className="w-20 shrink-0 self-stretch rounded-b-sm rounded-t-[999px] border border-primary/40"
            >
              {nominee.photoUrl ? (
                <img src={nominee.photoUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-xs text-primary">
                  <Camera aria-hidden="true" className="h-5 w-5" />
                  Foto
                </span>
              )}
            </PhotoDrop>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2">
                {nominee.userId === null ? (
                  <p className="min-w-0 flex-1 truncate text-[15px] text-primary">
                    <UserPlus aria-hidden="true" className="mr-1.5 inline h-4 w-4 -translate-y-px" />
                    Invitado
                  </p>
                ) : (
                  <p className="min-w-0 flex-1 truncate text-[15px] text-foreground">{nominee.fullName}</p>
                )}
                <button
                  type="button"
                  aria-label={`Quitar a ${nominee.name || nominee.fullName || "el invitado"}`}
                  onClick={() => remove(nominee.key)}
                  className="rounded-sm p-1.5 text-muted-foreground transition-colors hover:text-destructive"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <Input
                aria-label={nominee.userId === null ? "Nombre del invitado" : `Nombre en la boleta para ${nominee.fullName}`}
                placeholder={nominee.userId === null ? "Nombre del invitado" : "Apodo en la boleta (opcional)"}
                aria-invalid={nominee.userId === null && !nominee.name.trim()}
                required={nominee.userId === null}
                autoFocus={nominee.userId === null && !nominee.name}
                value={nominee.name}
                onChange={(event) => update(nominee.key, { name: event.target.value })}
                onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
                maxLength={60}
                className="bg-background/60"
              />
              <Input
                aria-label={`Razón para nominar a ${nominee.name || nominee.fullName || "el invitado"}`}
                placeholder="Razón (opcional)"
                value={nominee.reason}
                onChange={(event) => update(nominee.key, { reason: event.target.value })}
                onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
                maxLength={180}
                className="bg-background/60"
              />
            </div>
          </div>
        ))}
        {value.length === 0 && (
          <p className="flex flex-1 items-center justify-center rounded-sm border border-dashed border-border/70 px-4 py-8 text-center text-sm text-muted-foreground">
            {single
              ? "Toca a una persona, o agrega a un invitado; aquí podrás ponerle nombre, razón y foto."
              : "Toca a una persona para agregarla, las veces que quieras; aquí podrás ponerle nombre, razón y foto."}
          </p>
        )}
      </div>
    </div>
  );
}
