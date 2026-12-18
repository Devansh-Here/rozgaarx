import { BadgeCheck } from 'lucide-react'
import { useLang } from '../i18n'
import { statusFor, type Status } from '../lib/skillGap'

export type PassportRow = {
  role: string; skill: string; skill_hi: string; skill_en: string; score: number; total: number
}
type Props = {
  name: string; district: string; experience: string
  rows: PassportRow[]
  roleTitles: Record<string, [hi: string, en: string]>
}

const STATUS: Record<Status, [string, string]> = {
  demonstrated: ['सही जवाब ज़्यादा', 'Mostly correct'],
  developing: ['सीख रहे हैं', 'Developing'],
  missing: ['सीखना बाकी', 'Needs learning'],
  not_assessed: ['जाँचा नहीं', 'Not assessed'],
}

export default function PassportCard({ name, district, experience, rows, roleTitles }: Props) {
  const { t } = useLang()
  const roles = [...new Set(rows.map((r) => r.role))]

  return (
    <article className="rounded-lg border-2 border-leaf bg-white p-4">
      <header className="flex items-start gap-3">
        <BadgeCheck className="mt-1 shrink-0 text-leaf" aria-hidden />
        <div>
          <h2 className="text-xl font-bold">{t('स्किल पासपोर्ट', 'Skill Passport')}</h2>
          <p className="font-semibold">{name}</p>
          <p className="text-sm">{district}</p>
        </div>
      </header>

      {experience && (
        <section className="mt-4">
          <h3 className="font-semibold">{t('पिछला काम', 'Past work')}</h3>
          <p>{experience}</p>
          <p className="text-sm">{t('खुद बताया (जाँचा नहीं गया)', 'Self-declared (not checked)')}</p>
        </section>
      )}

      {roles.length === 0 ? (
        <p className="mt-4">{t('अभी कोई टेस्ट नहीं दिया।', 'No test taken yet.')}</p>
      ) : (
        roles.map((role) => (
          <section key={role} className="mt-4">
            <h3 className="font-semibold">{t(...(roleTitles[role] ?? [role, role]))}</h3>
            <ul className="divide-y divide-ink/15">
              {rows.filter((r) => r.role === role).map((r) => {
                const pct = r.total > 0 ? Math.round((r.score / r.total) * 100) : null
                return (
                  <li key={r.skill} className="py-2">
                    <div className="flex justify-between gap-3">
                      <span>{t(r.skill_hi, r.skill_en)}</span>
                      <span className="whitespace-nowrap">{r.score}/{r.total} · {t(...STATUS[statusFor(pct)])}</span>
                    </div>
                    <p className="text-sm">{t('प्लेटफ़ॉर्म टेस्ट से जाँचा', 'Platform-assessed')}</p>
                  </li>
                )
              })}
            </ul>
          </section>
        ))
      )}

      <p className="mt-4 border-t border-ink/15 pt-3 text-sm">
        {t('यह सरकारी सर्टिफ़िकेट नहीं है। छोटे ऑनलाइन टेस्ट से सिर्फ़ जानकारी मिलती है; असली काम की क्षमता प्रैक्टिकल से जाँची जाती है।',
           'This is not a government certificate. A short online test is only a guide; real work skill is checked through practical work.')}
      </p>
    </article>
  )
}