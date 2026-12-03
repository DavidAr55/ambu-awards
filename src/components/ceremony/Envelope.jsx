import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

// An ivory envelope closed with a crimson wax seal. When `open` flips, the flap lifts and the seal gives way.
export default function Envelope({ open = false, className }) {
  return (
    <div aria-hidden="true" className={cn("relative aspect-[3/2] w-full bg-ivory shadow-[0_24px_50px_-24px_rgba(0,0,0,0.9)]", className)}>
      {/* Lower folds */}
      <div
        className="absolute inset-0 bg-[#e3d6bb]"
        style={{ clipPath: "polygon(0 100%, 0 0, 50% 58%, 100% 0, 100% 100%)" }}
      />
      <div
        className="absolute inset-0 bg-[#ece0c7]"
        style={{ clipPath: "polygon(0 100%, 50% 46%, 100% 100%)" }}
      />
      <div className="absolute inset-0 border border-ivory-foreground/20" />

      {/* Flap */}
      <motion.div
        initial={false}
        animate={{ scaleY: open ? -1 : 1, opacity: open ? 0.55 : 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-x-0 top-0 h-[58%] origin-top bg-ivory"
        style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)", filter: "drop-shadow(0 2px 1px rgba(0,0,0,0.25))" }}
      />

      {/* Wax seal: the outer box centres it, the inner one animates (framer-motion owns `transform`). */}
      <div className="absolute left-1/2 top-[58%] aspect-square h-[20%] min-h-9 -translate-x-1/2 -translate-y-1/2">
        <motion.div
          initial={false}
          animate={{ scale: open ? 0.4 : 1, opacity: open ? 0 : 1 }}
          transition={{ duration: 0.35 }}
          className="flex h-full w-full items-center justify-center rounded-full bg-crimson shadow-[0_3px_8px_rgba(0,0,0,0.5)]"
        >
          <span className="absolute inset-[14%] rounded-full border border-crimson-foreground/35" />
          <span className="h-[18%] w-[18%] rotate-45 bg-crimson-foreground/70" />
        </motion.div>
      </div>
    </div>
  );
}
