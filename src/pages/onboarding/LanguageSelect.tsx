import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import { LANGUAGES } from "../../lang/languages";
import { setLanguage } from "../../lang";

export default function LanguageSelect() {
  const { t, i18n } = useTranslation();
  const nav = useNavigate();
  const [sel, setSel] = useState<string>(i18n.language || "hi");

  const pick = (code: string) => { setSel(code); void setLanguage(code); };

  return (
    <main className="min-h-dvh flex flex-col px-6 pt-10 pb-8 max-w-md mx-auto">
      <h1 className="text-3xl font-bold">{t("ob.langTitle")}</h1>
      <p className="mt-2 text-ink/60">{t("ob.langSub")}</p>

      <div className="mt-8 grid grid-cols-2 gap-3 flex-1 content-start">
        {LANGUAGES.map((l) => {
          const on = sel === l.code;
          return (
            <button key={l.code} onClick={() => pick(l.code)} aria-pressed={on}
              className={`relative min-h-20 rounded-2xl border-2 px-4 text-xl font-semibold text-left transition
                ${on ? "border-brand-600 bg-brand-50 shadow-card" : "border-ink/10 bg-white"}`}>
              {l.native}
              {on && <Check className="absolute top-3 right-3 size-5 text-brand-600" />}
            </button>
          );
        })}
      </div>

      <button onClick={() => nav("/mode")}
        className="mt-6 min-h-14 rounded-2xl bg-brand-600 text-white text-lg font-bold shadow-card active:scale-[0.98] transition">
        {t("ob.continue")}
      </button>
    </main>
  );
}