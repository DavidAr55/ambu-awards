import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { Check, Copy, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import NomineeAvatar from "@/components/nominee/NomineeAvatar";
import { cn } from "@/lib/utils";

const STATUS = {
  none: { label: "Sin votar", tone: "border-destructive/40 text-destructive", bar: "bg-destructive/60" },
  partial: { label: "A medias", tone: "border-primary/40 text-primary", bar: "bg-primary/70" },
  done: { label: "Completo", tone: "border-emerald-500/40 text-emerald-400", bar: "bg-emerald-500/80" },
};

const FILTERS = [
  { value: "pending", label: "Les falta" },
  { value: "none", label: "Sin votar" },
  { value: "partial", label: "A medias" },
  { value: "done", label: "Completos" },
  { value: "all", label: "Todos" },
];

const statusOf = ({ votes, ballot }) => (votes >= ballot ? "done" : votes === 0 ? "none" : "partial");

const relative = new Intl.RelativeTimeFormat("es-MX", { numeric: "auto" });
const STEPS = [
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
];

function ago(iso) {
  if (!iso) return null;
  const seconds = (new Date(iso).getTime() - Date.now()) / 1000;
  for (const [unit, size] of STEPS) {
    if (Math.abs(seconds) >= size) return relative.format(Math.round(seconds / size), unit);
  }
  return "hace un momento";
}

// Who has voted and who still owes their ballot. Only counts: nobody's choices are shown.
export default function VoterStatus({ voters = [] }) {
  const router = useRouter();
  const [filter, setFilter] = useState("pending");
  const [refreshing, setRefreshing] = useState(false);

  const people = voters.map((voter) => ({ ...voter, status: statusOf(voter) }));
  const count = (status) => people.filter((voter) => voter.status === status).length;
  const totals = { none: count("none"), partial: count("partial"), done: count("done") };
  const shown = people.filter((voter) =>
    filter === "all" ? true : filter === "pending" ? voter.status !== "done" : voter.status === filter,
  );
  const pending = people.filter((voter) => voter.status !== "done");

  const refresh = async () => {
    setRefreshing(true);
    try {
      await router.invalidate();
    } finally {
      setRefreshing(false);
    }
  };

  const copyPending = async () => {
    const lines = pending.map((voter) => `• ${voter.name} (${voter.votes}/${voter.ballot})`);
    try {
      await navigator.clipboard.writeText(`Les falta votar:\n${lines.join("\n")}`);
      toast.success("Lista copiada, ya puedes pegarla en el grupo");
    } catch {
      toast.error("No se pudo copiar la lista");
    }
  };

  return (
    <section className="rounded-sm border border-border card-gold p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-foreground">¿Quién ya votó?</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Cuántas categorías lleva cada quien. Nunca se muestra por quién votó.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={copyPending} disabled={pending.length === 0}>
            <Copy className="mr-2 h-4 w-4" />
            Copiar faltantes
          </Button>
          <Button variant="outline" size="sm" onClick={refresh} disabled={refreshing} aria-label="Actualizar">
            <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
          </Button>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
        {Object.entries(totals).map(([status, total]) => (
          <div key={status} className={cn("rounded-sm border bg-background/40 px-3 py-4", STATUS[status].tone)}>
            <dd className="font-display text-4xl">{total}</dd>
            <dt className="mt-1 text-xs uppercase tracking-[0.2em] text-muted-foreground">{STATUS[status].label}</dt>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filtrar personas">
        {FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={filter === option.value}
            onClick={() => setFilter(option.value)}
            className={cn(
              "rounded-full border px-3 py-1 text-sm transition",
              filter === option.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
          <Check className="h-4 w-4 text-emerald-400" />
          {filter === "pending" ? "Ya votaron todas las personas." : "Nadie en esta lista."}
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-border/50">
          {shown.map((voter) => {
            const status = STATUS[voter.status];
            const progress = voter.ballot ? Math.round((voter.votes / voter.ballot) * 100) : 100;
            return (
              <li key={voter.id} className="flex items-center gap-4 py-3">
                <NomineeAvatar name={voter.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[15px] text-foreground">{voter.name}</span>
                    {voter.role === "admin" && (
                      <span className="shrink-0 text-[11px] uppercase tracking-wider text-muted-foreground">admin</span>
                    )}
                  </div>
                  <div className="mt-1.5 flex items-center gap-3">
                    <span className="h-1 flex-1 overflow-hidden rounded-full bg-border/60">
                      <span className={cn("block h-full rounded-full", status.bar)} style={{ width: `${progress}%` }} />
                    </span>
                    <span className="w-12 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                      {voter.votes}/{voter.ballot}
                    </span>
                  </div>
                </div>
                <div className="hidden w-32 shrink-0 text-right text-xs text-muted-foreground sm:block">
                  {ago(voter.lastVoteAt) ?? "—"}
                </div>
                <span className={cn("w-24 shrink-0 rounded-full border px-2 py-0.5 text-center text-xs", status.tone)}>
                  {status.label}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
