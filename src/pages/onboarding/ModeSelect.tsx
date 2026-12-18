import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { UserRound, HandHelping } from "lucide-react";
import { markOnboarded, setMode, type Mode } from "../../lib/onboarding";

export default function ModeSelect() {
  const { t } = useTranslation();
  const nav = useNavigate();

  const choose = (m: Mode) => {
    setMode(m);
    markOnboarded();
    nav("/login");   // pehle "/auth" tha
  };

  const cards = [
    { m: "self" as const, icon: UserRound, title: "modeSelf", desc: "modeSelfD", soon: false },
    { m: "assisted" as const, icon: HandHelping, title: "modeHelp", desc: "modeHelpD", soon: false },
  ];

  return (
    <main className="min-h-dvh px-6 pt-10 pb-8 max-w-md mx-auto">
      <h1 className="text-3xl font-bold">{t("ob.modeTitle")}</h1>
      <div className="mt-8 space-y-4">
        {cards.map(({ m, icon: Icon, title, desc, soon }) => (
          <button key={m} onClick={() => choose(m)}
            className="w-full text-left rounded-[var(--radius-card)] bg-white border-2 border-ink/10 p-5 flex gap-4 items-start active:scale-[0.99] transition hover:border-brand-500 shadow-card">
            <div className="size-14 shrink-0 rounded-2xl bg-brand-100 grid place-items-center">
              <Icon className="size-7 text-brand-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold">{t(`ob.${title}`)}</h2>
                {soon && <span className="text-xs font-semibold bg-saffron-100 text-saffron-500 rounded-full px-2 py-0.5">{t("ob.soon")}</span>}
              </div>
              <p className="mt-1 text-sm text-ink/60">{t(`ob.${desc}`)}</p>
            </div>
          </button>
        ))}
      </div>
    </main>
  );
}