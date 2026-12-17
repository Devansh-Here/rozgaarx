import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HELLOS } from "../../lang/languages";

export default function HelloCycler() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % HELLOS.length), 1700);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="h-20 flex items-center justify-center" aria-live="off">
      <AnimatePresence mode="wait">
        <motion.span
          key={i}
          initial={{ y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -18, opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="text-5xl font-bold text-brand-600"
        >
          {HELLOS[i]}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}