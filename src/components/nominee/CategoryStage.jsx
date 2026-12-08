import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import NomineePoster from "./NomineePoster";
import NomineeShowcase from "./NomineeShowcase";

// One category on the nominees page: a centred title and its row of posters under the lights.
export default function CategoryStage({ category }) {
  const [shown, setShown] = useState(null);

  return (
    <section id={`categoria-${category.id}`} className="relative isolate scroll-mt-24 text-center">
      <div aria-hidden="true" className="stage-light pointer-events-none absolute inset-x-0 -top-10 -z-10 h-96" />

      <motion.div
        initial={{ opacity: 0, scale: 0.6 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 200, damping: 14 }}
      >
        <span aria-hidden="true" className="inline-block text-6xl drop-shadow-[0_0_24px_hsl(var(--primary)/0.7)]">
          {category.emoji}
        </span>
        <h2 className="gold-text mx-auto mt-2 max-w-3xl text-balance pb-1 font-display text-4xl leading-tight md:text-6xl">
          {category.title}
        </h2>
      </motion.div>

      <ul className="stage mt-10 flex flex-wrap justify-center gap-x-3 gap-y-8 sm:gap-x-7">
        {category.nominees.map((nominee, position) => (
          <motion.li
            key={nominee.id}
            initial={{ opacity: 0, y: 120, rotate: position % 2 ? 9 : -9 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ type: "spring", stiffness: 130, damping: 14, delay: Math.min(position, 6) * 0.12 }}
            className="w-[calc(50%-0.375rem)] sm:w-60 lg:w-64"
          >
            <NomineePoster nominee={nominee} onOpen={() => setShown(position)} />
          </motion.li>
        ))}
      </ul>

      {category.nominees.length === 0 ? (
        <p className="text-muted-foreground">Todavía no hay nominados en esta categoría.</p>
      ) : (
        <Link
          to="/categories/$categoryId"
          params={{ categoryId: category.id }}
          className="mt-9 inline-block rounded-sm border border-primary/50 px-6 py-2.5 text-[15px] text-primary transition hover:scale-105 hover:bg-primary hover:text-primary-foreground"
        >
          Votar en esta categoría
        </Link>
      )}

      <NomineeShowcase category={category} index={shown} onIndexChange={setShown} />
    </section>
  );
}
