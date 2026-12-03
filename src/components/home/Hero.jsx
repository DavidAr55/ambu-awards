import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import Ornament from "@/components/site/Ornament";
import CountdownTimer from "@/components/home/CountdownTimer";

const rise = {
  hidden: { opacity: 0, y: 18 },
  show: (i) => ({ opacity: 1, y: 0, transition: { duration: 0.8, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] } }),
};

export default function Hero({ eventDate, tagline, stats = [] }) {
  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="rays pointer-events-none absolute inset-0 -z-10" />

      <div className="mx-auto max-w-5xl px-6 pb-16 pt-20 text-center md:pb-24 md:pt-28">
        <motion.p
          custom={0}
          variants={rise}
          initial="hidden"
          animate="show"
          className="font-display text-xl italic text-primary sm:text-2xl"
        >
          La Academia de las PUTAs presenta
        </motion.p>

        <motion.h1
          custom={1}
          variants={rise}
          initial="hidden"
          animate="show"
          className="mt-4 font-display text-[4.25rem] font-medium leading-[0.95] sm:text-[6.5rem] md:text-[9rem]"
        >
          <span className="gold-text">Los Felix Awords 2026</span>
        </motion.h1>

        <motion.div custom={2} variants={rise} initial="hidden" animate="show">
          <Ornament className="mt-8" />
          <p className="mx-auto mt-7 max-w-xl text-balance text-base leading-relaxed text-muted-foreground sm:text-lg">
            {tagline ||
              "La Academia de las PUTAs (Partido de Unión de Trabajadores de la AMBU) se reúne por primera vez para honrar la máxima llevadera para que no se aguanten. De dos a cuatro nominados por categoría, un voto por persona."}
          </p>
        </motion.div>

        <motion.div custom={3} variants={rise} initial="hidden" animate="show" className="mt-12">
          <CountdownTimer target={eventDate} />
        </motion.div>

        <motion.div
          custom={4}
          variants={rise}
          initial="hidden"
          animate="show"
          className="mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link to="/categories">Votar ahora</Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
            <Link to="/nominees">Ver nominados</Link>
          </Button>
        </motion.div>

        {stats.length > 0 && (
          <motion.dl
            custom={5}
            variants={rise}
            initial="hidden"
            animate="show"
            className="mx-auto mt-16 grid max-w-xl grid-cols-3 gap-4 border-t border-primary/25 pt-8"
          >
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="font-display text-3xl text-foreground sm:text-4xl">{stat.value}</dt>
                <dd className="mt-1 text-sm text-muted-foreground">{stat.label}</dd>
              </div>
            ))}
          </motion.dl>
        )}
      </div>
    </section>
  );
}
