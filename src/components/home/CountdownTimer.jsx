import { useEffect, useState } from "react";

const UNITS = [
  { key: "d", label: "días" },
  { key: "h", label: "horas" },
  { key: "m", label: "minutos" },
  { key: "s", label: "segundos" },
];

function breakdown(ms) {
  return {
    d: Math.floor(ms / 86400000),
    h: Math.floor((ms / 3600000) % 24),
    m: Math.floor((ms / 60000) % 60),
    s: Math.floor((ms / 1000) % 60),
  };
}

export default function CountdownTimer({ target, className }) {
  const [now, setNow] = useState(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const targetMs = target ? new Date(target).getTime() : 0;
  const left = now ? Math.max(0, targetMs - now) : null;
  const parts = left === null ? null : breakdown(left);

  return (
    <div className={className}>
      <p className="font-display text-lg italic text-muted-foreground">Faltan para la gala</p>
      <div className="frame-double mx-auto mt-4 inline-flex items-start justify-center gap-4 bg-card px-6 py-6 sm:gap-8 sm:px-12">
        {UNITS.map((unit, i) => (
          <div key={unit.key} className="flex items-start gap-4 sm:gap-8">
            {i > 0 && <span className="mt-2 h-10 w-px bg-primary/25 sm:h-12" aria-hidden="true" />}
            <div className="min-w-[3rem] sm:min-w-[4.5rem]">
              <div className="font-display text-4xl tabular-nums text-foreground sm:text-6xl">
                {parts ? String(parts[unit.key]).padStart(2, "0") : "--"}
              </div>
              <div className="mt-1 text-xs text-muted-foreground sm:text-sm">{unit.label}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
