import { motion } from "framer-motion";
import NomineeAvatar from "@/components/nominee/NomineeAvatar";

// Every nominee of a category with a bar for its votes, most voted first.
export default function VoteTally({ nominees, className }) {
  const top = Math.max(1, ...nominees.map((nominee) => nominee.votes));

  return (
    <ul className={className}>
      {[...nominees]
        .sort((a, b) => b.votes - a.votes)
        .map((nominee) => (
          <li key={nominee.id} className="flex items-center gap-3">
            <NomineeAvatar name={nominee.name} photoUrl={nominee.photo_url} size="sm" />
            <span className="w-28 shrink-0 truncate text-[15px] text-foreground/90">{nominee.name}</span>
            <span className="h-px flex-1 bg-border">
              <motion.span
                initial={{ width: 0 }}
                animate={{ width: `${(nominee.votes / top) * 100}%` }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="block h-[3px] -translate-y-px bg-primary"
              />
            </span>
            <span className="w-6 text-right text-[15px] tabular-nums text-foreground/80">{nominee.votes}</span>
          </li>
        ))}
    </ul>
  );
}
