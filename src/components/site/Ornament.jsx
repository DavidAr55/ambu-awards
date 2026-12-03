import { cn } from "@/lib/utils";

// Art Deco divider: a double rule on each side of a stepped diamond.
function Rule({ side }) {
  return (
    <span className="flex w-14 flex-col gap-[3px] sm:w-24">
      <span className={cn("h-px bg-gradient-to-r", side === "left" ? "from-transparent to-primary/70" : "from-primary/70 to-transparent")} />
      <span
        className={cn(
          "h-px w-2/3 bg-primary/40",
          side === "left" ? "self-end" : "self-start",
        )}
      />
    </span>
  );
}

export default function Ornament({ className }) {
  return (
    <div aria-hidden="true" className={cn("flex items-center justify-center gap-3 text-primary", className)}>
      <Rule side="left" />
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1">
        <path d="M11 1 21 11 11 21 1 11Z" />
        <path d="M11 6 16 11 11 16 6 11Z" fill="currentColor" stroke="none" />
      </svg>
      <Rule side="right" />
    </div>
  );
}
