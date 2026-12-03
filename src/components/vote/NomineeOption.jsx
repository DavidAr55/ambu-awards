import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import NomineeAvatar from "@/components/nominee/NomineeAvatar";

// One line of a paper ballot: a box to mark, then the name. Marked boxes are stamped in crimson.
export default function NomineeOption({ nominee, selected, disabled, pending, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled || pending}
      aria-pressed={selected}
      className={cn(
        "group flex w-full items-center gap-3 border-b border-ivory-foreground/15 px-2 py-3 text-left transition-colors last:border-b-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson/60",
        selected ? "bg-crimson/[0.07]" : "hover:bg-ivory-foreground/[0.05]",
        (disabled || pending) && "cursor-not-allowed opacity-60",
      )}
    >
      <span
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center border transition-colors",
          selected
            ? "border-crimson bg-crimson text-crimson-foreground"
            : "border-ivory-foreground/45 text-transparent group-hover:border-crimson/70 group-hover:text-crimson/40",
        )}
      >
        <Check className="h-4 w-4" strokeWidth={3} />
      </span>
      <NomineeAvatar
        name={nominee.name}
        photoUrl={nominee.photo_url}
        size="sm"
        className="border-ivory-foreground/30 bg-transparent text-ivory-foreground/70"
      />
      <span
        className={cn(
          "flex-1 truncate font-display text-lg leading-tight text-ivory-foreground",
          selected && "font-semibold",
        )}
      >
        {nominee.name}
      </span>
    </button>
  );
}
