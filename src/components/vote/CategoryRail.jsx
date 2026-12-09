import { useEffect, useRef } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

// Every category as a medallion: where you are, and which ones already have your vote.
export default function CategoryRail({ categories, currentId, voted, onSelect }) {
  const rail = useRef(null);

  // Keeps the current medallion in the middle without scrolling the page.
  useEffect(() => {
    const box = rail.current;
    const item = box?.querySelector('[aria-current="true"]');
    if (!item) return;
    box.scrollTo({ left: item.offsetLeft - (box.clientWidth - item.clientWidth) / 2, behavior: "smooth" });
  }, [currentId]);

  return (
    <nav aria-label="Categorías" ref={rail} className="relative overflow-x-auto pb-2 pt-3 [scrollbar-width:thin]">
      <ul className="mx-auto flex w-max gap-2 px-4">
        {categories.map((category) => {
          const current = category.id === currentId;
          const done = voted.has(category.id);
          return (
            <li key={category.id}>
              <button
                type="button"
                title={category.title}
                aria-label={`${category.title}${done ? ", ya votaste" : ""}`}
                aria-current={current}
                onClick={() => onSelect(category.id)}
                className={cn(
                  "relative flex h-12 w-12 items-center justify-center rounded-full border text-xl transition hover:-translate-y-1 hover:border-primary",
                  done ? "border-primary/70 bg-primary/15" : "border-border",
                  current && "scale-110 border-2 border-primary shadow-[0_0_24px_hsl(var(--primary)/0.6)]",
                )}
              >
                <span aria-hidden="true">{category.emoji}</span>
                {done && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-crimson text-crimson-foreground">
                    <Check aria-hidden="true" className="h-3 w-3" strokeWidth={4} />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
