import { cn } from "@/lib/utils";

function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function CategoryCard({ category, className }) {
  return (
    <article
      className={cn(
        "group relative border border-border card-gold p-6 transition-colors hover:border-primary/50",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/40 text-lg [filter:grayscale(1)_sepia(0.7)_saturate(2)]"
        >
          {category.emoji || "🏆"}
        </span>
        <h3 className="font-display text-xl leading-tight text-foreground">{category.title}</h3>
      </div>

      <ul className="mt-5 space-y-2.5 border-t border-primary/20 pt-5">
        {(category.nominees || []).map((nominee) => (
          <li key={nominee.id || nominee.name} className="flex items-center gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-primary/30 text-[11px] text-primary">
              {initials(nominee.name)}
            </span>
            <span className="truncate text-[15px] text-muted-foreground">{nominee.name}</span>
          </li>
        ))}
        {(category.nominees || []).length === 0 && (
          <li className="text-[15px] text-muted-foreground/70">Aún sin nominados</li>
        )}
      </ul>
    </article>
  );
}
