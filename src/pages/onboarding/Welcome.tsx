import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import { Target, Compass, BadgeCheck, ShieldCheck, ChevronRight } from "lucide-react";
import HelloCycler from "../../components/onboarding/HelloCycler";

const SLIDES = [
  { icon: null, t: "welcome", d: null },
  { icon: Target, t: "s1t", d: "s1d" },
  { icon: Compass, t: "s2t", d: "s2d" },
  { icon: BadgeCheck, t: "s3t", d: "s3d" },
  { icon: ShieldCheck, t: "s4t", d: "s4d" },
] as const;

export default function Welcome() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const last = i === SLIDES.length - 1;
  const s = SLIDES[i];
  const Icon = s.icon;

  const go = (n: number) => { setDir(n > i ? 1 : -1); setI(n); };
  const next = () => (last ? nav("/language") : go(i + 1));

  return (
    <main className="min-h-dvh flex flex-col px-6 pt-6 pb-8 max-w-md mx-auto">
      <div className="flex justify-end h-10">
        {!last && (
          <button onClick={() => nav("/language")}
            className="px-3 min-h-12 text-sm font-semibold text-ink/60">
            {t("ob.skip", { lng: "en" })} / {t("ob.skip", { lng: "hi" })}
          </button>
        )}
      </div>

      <div className="flex-1 flex items-center">
        <AnimatePresence mode="wait" custom={dir}>
          <motion.section
            key={i}
            custom={dir}
            initial={{ x: dir * 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: dir * -60, opacity: 0 }}
            transition={{ duration: 0.3 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60 && !last) go(i + 1);
              if (info.offset.x > 60 && i > 0) go(i - 1);
            }}
            className="w-full text-center"
          >
            {Icon ? (
              <div className="mx-auto mb-8 size-32 rounded-[2rem] bg-brand-100 grid place-items-center shadow-card">
                <Icon className="size-16 text-brand-600" strokeWidth={1.6} />
              </div>
            ) : (
              <div className="mb-6"><HelloCycler /></div>
            )}
            <h1 className="text-3xl font-bold leading-tight">{t(`ob.${s.t}`, { lng: "en" })}</h1>
            <p className="mt-1 text-xl font-semibold text-brand-700">{t(`ob.${s.t}`, { lng: "hi" })}</p>
            {s.d && (
              <div className="mt-5 space-y-2 text-ink/70">
                <p>{t(`ob.${s.d}`, { lng: "en" })}</p>
                <p>{t(`ob.${s.d}`, { lng: "hi" })}</p>
              </div>
            )}
          </motion.section>
        </AnimatePresence>
      </div>

      <div className="flex justify-center gap-2 mb-6" role="tablist">
        {SLIDES.map((_, n) => (
          <button key={n} aria-label={`Slide ${n + 1}`} onClick={() => go(n)}
            className={`h-2.5 rounded-full transition-all ${n === i ? "w-8 bg-brand-600" : "w-2.5 bg-ink/20"}`} />
        ))}
      </div>

      <button onClick={next}
        className="min-h-14 rounded-2xl bg-brand-600 text-white text-lg font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition shadow-card">
        {last ? `${t("ob.start", { lng: "en" })} / ${t("ob.start", { lng: "hi" })}` : t("ob.next", { lng: "en" })}
        <ChevronRight className="size-5" />
      </button>
    </main>
  );
}