import Ornament from "@/components/site/Ornament";

export default function PageHeader({ kicker, title, subtitle }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-border/60">
      <div className="mx-auto max-w-4xl px-6 py-14 text-center md:py-20">
        {kicker && (
          <p className="font-display text-lg italic text-primary">{kicker}</p>
        )}
        <h1 className="mt-3 font-display text-5xl leading-[1.05] text-foreground md:text-7xl">
          {title}
        </h1>
        <Ornament className="mt-5" />
        {subtitle && (
          <p className="mx-auto mt-5 max-w-xl text-balance text-sm leading-relaxed text-muted-foreground">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}