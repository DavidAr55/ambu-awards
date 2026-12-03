// A static programme strip: the category names set between diamonds.
export default function Marquee({ items = [] }) {
  if (items.length === 0) return null;

  return (
    <div className="border-y border-primary/25 bg-card/40 px-6 py-5">
      <ul className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-6 gap-y-2">
        {items.map((item, i) => (
          <li key={`${item}-${i}`} className="flex items-center gap-6">
            {i > 0 && <span className="h-1 w-1 rotate-45 bg-primary/70" aria-hidden="true" />}
            <span className="font-display text-lg italic text-muted-foreground">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
