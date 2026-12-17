import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, CircleDashed, CircleHelp, XCircle, ShieldAlert, ChevronRight } from 'lucide-react'
import { useLang } from '../i18n'
import { supabase } from '../lib/supabase'
import { loadGapData, type Status } from '../lib/skillGap'
import { recommend, type Recommendation, type RoleInfo } from '../lib/recommend'

const BADGE: Record<Status, { icon: typeof CheckCircle2; cls: string; hi: string; en: string }> = {
  demonstrated: { icon: CheckCircle2, cls: 'bg-brand-100 text-brand-700', hi: 'दिखाया', en: 'Demonstrated' },
  developing: { icon: CircleDashed, cls: 'bg-saffron-100 text-saffron-500', hi: 'सीख रहे हैं', en: 'Developing' },
  missing: { icon: XCircle, cls: 'bg-red-100 text-red-700', hi: 'कमी है', en: 'Missing' },
  not_assessed: { icon: CircleHelp, cls: 'bg-ink/10 text-ink/70', hi: 'अभी जांचा नहीं', en: 'Not yet assessed' },
}

export default function Careers() {
  const { t, lang } = useLang()
  const [recs, setRecs] = useState<Recommendation[] | null>(null)
  const [error, setError] = useState(false)
  const [assessed, setAssessed] = useState(0)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const [{ roles, reqs, results }, { data: prof }] = await Promise.all([
          loadGapData(),
          supabase.from('candidate_profiles').select('interest').maybeSingle(),
        ])
        if (!alive) return
        setAssessed(results.length)
        setRecs(recommend(roles as RoleInfo[], reqs, results, prof?.interest ?? ''))
      } catch {
        if (alive) setError(true)
      }
    })()
    return () => { alive = false }
  }, [])

  if (error) return <p>{t('डेटा लोड नहीं हो सका। दोबारा कोशिश करें।', 'Could not load data. Please try again.')}</p>
  if (!recs) return <p>{t('लोड हो रहा है...', 'Loading...')}</p>

  if (assessed === 0) {
    return (
      <div className="rounded-[var(--radius-card)] bg-white p-6 shadow-card text-center">
        <p className="text-lg font-semibold">
          {t('सुझाव पाने के लिए पहले एक टेस्ट दें।', 'Take at least one test to get suggestions.')}
        </p>
        <Link to="/assessment" className="mt-4 inline-flex min-h-12 items-center rounded-2xl bg-brand-600 px-6 font-bold text-white">
          {t('टेस्ट शुरू करें', 'Start a test')}
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold">{t('आपके लिए करियर सुझाव', 'Career suggestions for you')}</h1>
        <p className="mt-1 text-sm text-ink/60">
          {t(
            'ये केवल शुरुआती सुझाव हैं। इनसे नौकरी या योग्यता की गारंटी नहीं मिलती।',
            'These are exploratory suggestions. They do not guarantee eligibility or a job.',
          )}
        </p>
      </header>

      {recs.map((r) => (
        <article key={r.role.role} className="rounded-[var(--radius-card)] bg-white p-5 shadow-card border border-ink/5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">{lang === 'hi' ? r.role.title_hi : r.role.title_en}</h2>
              <p className="mt-1 text-sm text-ink/60">
                {lang === 'hi' ? r.role.description_hi : r.role.description_en}
              </p>
            </div>
            <div className="shrink-0 text-center">
              {r.confidence > 0 ? (
                <>
                  <div className="text-3xl font-bold text-brand-600">{r.fit}%</div>
                  <div className="text-xs text-ink/50">{t('मेल', 'fit')}</div>
                </>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-ink/10 px-2.5 py-1 text-xs font-semibold text-ink/70">
                  <CircleHelp className="size-4" aria-hidden />
                  {t('अभी जांच नहीं', 'Not assessed')}
                </span>
              )}
            </div>
          </div>

          {r.confidence > 0 ? (
            <>
              <div className="mt-3 h-2 rounded-full bg-ink/10" aria-hidden>
                <div className="h-2 rounded-full bg-brand-500" style={{ width: `${r.fit}%` }} />
              </div>
              <p className="mt-2 text-xs text-ink/50">
                {t(
                  `यह सुझाव ${r.confidence}% स्किल जांच पर आधारित है।`,
                  `Based on ${r.confidence}% of this role's skills assessed.`,
                )}
              </p>
            </>
          ) : (
            <Link
              to="/assessment"
              className="mt-3 inline-flex min-h-12 items-center rounded-2xl bg-brand-600 px-6 font-bold text-white"
            >
              {t('इस काम का टेस्ट दें', 'Take the test for this role')}
            </Link>
          )}

          {r.interestMatch && (
            <p className="mt-2 text-sm font-semibold text-brand-700">
              {t('✓ आपकी रुचि से मेल खाता है', '✓ Matches your interest')}
            </p>
          )}

          {r.role.safety_critical && (
            <div className="mt-3 flex gap-2 rounded-xl bg-saffron-100 p-3 text-sm">
              <ShieldAlert className="size-5 shrink-0 text-saffron-500" aria-hidden />
              <p>
                {t(
                  'यह टेस्ट प्रैक्टिकल ट्रेनिंग का विकल्प नहीं है। बिजली या EV का काम केवल प्रशिक्षित व्यक्ति की निगरानी में करें।',
                  'This quiz is not a substitute for practical training. Do electrical or EV work only under trained supervision.',
                )}
              </p>
            </div>
          )}

          {r.mandatoryIssues.length > 0 && (
            <p className="mt-3 text-sm font-semibold text-red-700">
              {t('ज़रूरी स्किल में कमी: ', 'Mandatory skill gap: ')}
              {r.mandatoryIssues.map((m) => (lang === 'hi' ? m.skill_hi : m.skill_en)).join(', ')}
            </p>
          )}

          {r.gaps.length > 0 && (
            <ul className="mt-4 space-y-2">
              {r.gaps.map((g) => {
                const b = BADGE[g.status]
                const Icon = b.icon
                return (
                  <li key={g.skill} className="flex items-center justify-between gap-2 text-sm">
                    <span>{lang === 'hi' ? g.skill_hi : g.skill_en}</span>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold ${b.cls}`}>
                      <Icon className="size-4" aria-hidden />
                      {lang === 'hi' ? b.hi : b.en}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}

          {r.strengths.length > 0 && (
            <p className="mt-3 text-sm text-brand-700">
              {t('आपकी ताकत: ', 'Your strengths: ')}
              {r.strengths.map((s) => (lang === 'hi' ? s.skill_hi : s.skill_en)).join(', ')}
            </p>
          )}

          <Link
            to={`/careers/${r.role.role}`}
            className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-2xl border border-brand-600 px-5 font-bold text-brand-700"
          >
            {t('पूरा विवरण देखें', 'See full details')}
            <ChevronRight className="size-5" aria-hidden />
          </Link>
        </article>
      ))}
    </div>
  )
}