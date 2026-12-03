const STEPS = [
  {
    title: "Se nominan",
    text: "Cada categoría recibe de dos a cuatro nombres. Los propone la organización y quedan en la boleta.",
  },
  {
    title: "Se vota",
    text: "Un voto por persona y por categoría. Puedes cambiarlo cuantas veces quieras hasta la gala.",
  },
  {
    title: "Se abren los sobres",
    text: "La noche de la presentación se revelan los ganadores, uno por uno, en vivo.",
  },
];

const ROMAN = ["I", "II", "III"];

export default function HowItWorks() {
  return (
    <section className="border-y border-primary/25 bg-card/30">
      <div className="mx-auto max-w-6xl px-6 py-20 md:py-24">
        <ol className="grid gap-12 md:grid-cols-3 md:gap-0">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className="text-center md:px-8 md:[&:not(:first-child)]:border-l md:[&:not(:first-child)]:border-primary/20"
            >
              <span className="font-display text-5xl italic text-primary">{ROMAN[i]}</span>
              <h3 className="mt-3 font-display text-2xl text-foreground">{step.title}</h3>
              <p className="mx-auto mt-3 max-w-xs text-[15px] leading-relaxed text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
