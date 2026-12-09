import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";
import { initials } from "./NomineeAvatar";

const SPRING = { stiffness: 220, damping: 18 };

// The face of a poster: photo (or initials), name and reason. Shared with the admin preview.
export function PosterFace({ name, reason, photoUrl }) {
  return (
    <>
      {photoUrl ? (
        <img src={photoUrl} alt="" className="poster-photo absolute inset-0 h-full w-full object-cover" />
      ) : (
        <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center pb-16 font-display text-7xl italic text-primary/80">
          {initials(name)}
        </span>
      )}
      <span className="absolute inset-x-0 bottom-0 block bg-gradient-to-t from-black via-black/85 to-transparent px-3 pb-4 pt-16 text-center">
        <span className="block break-words font-display text-lg leading-tight text-foreground sm:text-2xl">{name}</span>
        {reason && (
          <span className="poster-reason">
            <span className="overflow-hidden">
              <span className="mt-2 line-clamp-2 font-display text-sm italic leading-snug text-accent-foreground sm:line-clamp-4 sm:text-base">
                {reason}
              </span>
            </span>
          </span>
        )}
      </span>
    </>
  );
}

export const POSTER_SHAPE =
  "relative block aspect-[3/4.4] w-full overflow-hidden rounded-b-sm rounded-t-[999px] border border-primary/50 bg-card";

// A poster that leans towards the mouse, with a foil glare under the pointer.
export default function NomineePoster({ nominee, selected, onOpen }) {
  const still = useReducedMotion();
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const rotateY = useSpring(useTransform(x, [0, 1], [-16, 16]), SPRING);
  const rotateX = useSpring(useTransform(y, [0, 1], [12, -12]), SPRING);
  const glareX = useTransform(x, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(y, [0, 1], ["0%", "100%"]);
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgb(255 236 180 / 0.55), rgb(226 201 135 / 0.15) 28%, transparent 60%)`;

  const follow = (event) => {
    if (still || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - box.left) / box.width);
    y.set((event.clientY - box.top) / box.height);
  };

  const rest = () => {
    x.set(0.5);
    y.set(0.5);
  };

  return (
    <div className="poster [perspective:900px]">
      <motion.button
        type="button"
        onClick={onOpen}
        onPointerMove={follow}
        onPointerLeave={rest}
        whileTap={{ scale: 0.97 }}
        style={{ rotateX, rotateY }}
        aria-label={`Ver a ${nominee.name}`}
        className={cn(
          POSTER_SHAPE,
          selected && "border-2 border-crimson shadow-[0_0_50px_-8px_hsl(var(--crimson))]",
          "poster-frame focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary",
        )}
      >
        <PosterFace name={nominee.name} reason={nominee.reason} photoUrl={nominee.photo_url} />
        <motion.span aria-hidden="true" style={{ background: glare }} className="poster-glare pointer-events-none absolute inset-0" />
        <span aria-hidden="true" className="poster-sweep pointer-events-none absolute inset-0" />
        {selected && (
          <motion.span
            aria-hidden="true"
            initial={{ scale: 3, opacity: 0, rotate: 10 }}
            animate={{ scale: 1, opacity: 1, rotate: -12 }}
            transition={{ type: "spring", stiffness: 320, damping: 16 }}
            className="pointer-events-none absolute left-1/2 top-[22%] -ml-16 w-32 border-4 border-double border-crimson-foreground bg-crimson py-1 text-center font-display text-2xl text-crimson-foreground"
          >
            Tu voto
          </motion.span>
        )}
      </motion.button>
    </div>
  );
}
