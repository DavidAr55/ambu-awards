import { cn } from "@/lib/utils";

const SIZES = {
  sm: "h-8 w-8 rounded-full text-[11px]",
  md: "h-11 w-11 rounded-full text-sm",
};

export function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function NomineeAvatar({ name, photoUrl, size = "md", className }) {
  if (photoUrl) {
    return (
      <span
        className={cn("relative block shrink-0 overflow-hidden border border-primary/50", SIZES[size], className)}
      >
        <img src={photoUrl} alt={name} className="h-full w-full object-cover" />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center border border-primary/40 bg-primary/5 font-display italic text-primary",
        SIZES[size],
        className,
      )}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
