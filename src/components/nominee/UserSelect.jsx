import { useQuery } from "@tanstack/react-query";
import { getUsers } from "@/lib/server-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Picks a registered user who is not yet among the category's nominees.
export default function UserSelect({ id, value, onChange, nominees = [] }) {
  const { data, error, isPending } = useQuery({ queryKey: ["users"], queryFn: () => getUsers() });
  const taken = new Set(nominees.map((nominee) => nominee.user_id));
  const users = (data?.users ?? []).filter((user) => !taken.has(user.id));

  if (error) return <p className="text-sm text-destructive">{error.message}</p>;

  return (
    <Select value={value ? String(value) : ""} onValueChange={(next) => onChange(Number(next))} disabled={isPending}>
      <SelectTrigger id={id} className="bg-background/60">
        <SelectValue placeholder={isPending ? "Cargando…" : "Elige a una persona"} />
      </SelectTrigger>
      <SelectContent className="max-h-72 border-border/70 bg-card">
        {users.map((user) => (
          <SelectItem key={user.id} value={String(user.id)}>
            {user.full_name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
