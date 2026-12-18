import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ClipboardCheck, HardHat } from 'lucide-react'
import { useLang } from '../i18n'
import { supabase } from '../lib/supabase'
import { computeGap, loadGapData, type GapRow, type Result } from '../lib/skillGap'
import { recommend, type Recommendation, type RoleInfo } from '../lib/recommend'
import SkillStatusBadge from '../components/SkillStatusBadge'
import SafetyNotice from '../components/SafetyNotice'
import Roadmap from '../components/Roadmap'
import AiExplain from '../components/AiExplain'

type Loaded = {
  role: RoleInfo | null
  rec: Recommendation | null
  rows: GapRow[]
  results: Result[]
  quizSkills: Set<string>
}

const linkBtn =
  'inline-flex min-h-12 items-center gap-2 rounded-2xl bg-brand-600 px-5 font-bold text-white'

export default function RoleDetail() {
  const { role: roleId = '' } = useParams()
  const { t, lang } = useLang()
  const [data, setData] = useState<Loaded | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const [gap, quiz] = await Promise.all([
          loadGapData(),
          supabase.from('assessment_questions').select('skill').eq('role', roleId),
        ])
        if (quiz.error) throw quiz.error
        if (!alive) return
        const role = (gap.roles as RoleInfo[]).find((r) => r.role === roleId) ?? null
        const roleReqs = gap.reqs.filter((r) => r.role === roleId)
        setData({
          role,
          rec: role ? recommend([role], gap.reqs, gap.results, '')[0] : null,
          rows: computeGap(roleReqs, gap.results),
          results: gap.results,
          quizSkills: new Set((quiz.data ?? []).map((q) => q.skill as string)),
        })
      } catch {
        if (alive) setError(true)
      }
    })()
    return () => { alive = false }
  }, [roleId])

  const back = (
    <Link to="/careers" className="inline-flex min-h-12 items-center gap-2 font-semibold underline">
      <ArrowLeft className="size-5" aria-hidden />
      {t('सुझावों पर वापस', 'Back to suggestions')}
    </Link>
  )

  if (error) {
    return <p role="alert">{t('डेटा लोड नहीं हो सका। दोबारा कोशिश करें।', 'Could not load data. Please try again.')}</p>
  }
  if (!data) return <p>{t('लोड हो रहा है...', 'Loading...')}</p>

  const { role, rec, rows, results, quizSkills } = data

  if (!role || !rec) {
    return (
      <div className="space-y-4">
        <p>{t('यह काम नहीं मिला।', 'This role was not found.')}</p>
        {back}
      </div>
    )
  }

  const name = (r: { skill_hi: string; skill_en: string }) => (lang === 'hi' ? r.skill_hi : r.skill_en)
  const mandatory = rows.filter((r) => r.mandatory)
  const others = rows.filter((r) => !r.mandatory)

  function SkillRow({ row }: { row: GapRow }) {
    const res = results.find((x) => x.role === roleId && x.skill === row.skill)
    const hasQuiz = quizSkills.has(row.skill)
    return (
      <li className="space-y-2 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold">{name(row)}</span>
          <SkillStatusBadge status={row.status} />
        </div>

        {res && (
          <p className="text-sm text-ink/60">
            {res.score} / {res.total} {t('सवाल सही', 'questions correct')}
          </p>
        )}

        {row.status !== 'demonstrated' && hasQuiz && (
          <Link to={`/assessment?role=${roleId}`} className={linkBtn}>
            <ClipboardCheck className="size-5" aria-hidden />
            {res ? t('फिर से टेस्ट दें', 'Retake the test') : t('इस स्किल का टेस्ट दें', 'Take the test for this skill')}
          </Link>
        )}

        {row.status !== 'demonstrated' && !hasQuiz && (
          <p className="flex gap-2 text-sm text-ink/70">
            <HardHat className="size-5 shrink-0" aria-hidden />
            {t(
              'इस स्किल का क्विज़ अभी उपलब्ध नहीं है। इसकी जांच प्रैक्टिकल काम से होनी चाहिए।',
              'There is no quiz for this skill yet. It should be checked through practical work.',
            )}
          </p>
        )}
      </li>
    )
  }

  return (
    <div className="space-y-5">
      {back}

      <header className="rounded-[var(--radius-card)] border border-ink/5 bg-white p-5 shadow-card">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">{lang === 'hi' ? role.title_hi : role.title_en}</h1>
            <p className="mt-1 text-sm text-ink/60">
              {lang === 'hi' ? role.description_hi : role.description_en}
            </p>
          </div>
          <div className="shrink-0 text-center">
            {rec.confidence > 0 ? (
              <>
                <div className="text-3xl font-bold text-brand-600">{rec.fit}%</div>
                <div className="text-xs text-ink/50">{t('मेल', 'fit')}</div>
              </>
            ) : (
              <SkillStatusBadge status="not_assessed" />
            )}
          </div>
        </div>
        {rec.confidence > 0 && (
          <p className="mt-3 text-xs text-ink/50">
            {t(
              `यह ${rec.confidence}% स्किल जांच पर आधारित है।`,
              `Based on ${rec.confidence}% of this role's skills assessed.`,
            )}
          </p>
        )}
      </header>

      {role.safety_critical && <SafetyNotice />}

      {rec.mandatoryIssues.length > 0 && (
        <p role="status" className="rounded-xl bg-red-100 p-3 text-sm font-semibold text-red-700">
          {t('ज़रूरी स्किल में कमी: ', 'Mandatory skill gap: ')}
          {rec.mandatoryIssues.map(name).join(', ')}
        </p>
      )}

      <section className="rounded-[var(--radius-card)] border border-ink/5 bg-white p-5 shadow-card">
        <h2 className="text-lg font-bold">{t('ज़रूरी स्किल', 'Mandatory skills')}</h2>
        <ul className="divide-y divide-ink/15">
          {mandatory.map((r) => <SkillRow key={r.skill} row={r} />)}
        </ul>
      </section>

      {others.length > 0 && (
        <section className="rounded-[var(--radius-card)] border border-ink/5 bg-white p-5 shadow-card">
          <h2 className="text-lg font-bold">{t('बाकी स्किल', 'Other skills')}</h2>
          <ul className="divide-y divide-ink/15">
            {others.map((r) => <SkillRow key={r.skill} row={r} />)}
          </ul>
        </section>
      )}
      <AiExplain />

      <Roadmap roleId={roleId} gaps={rows.filter((r) => r.status !== 'demonstrated')} />

      <p className="text-sm text-ink/60">
        {t(
          'यह छोटा टेस्ट है, सर्टिफ़िकेट नहीं। काम का हुनर प्रैक्टिकल से जाँचा जाता है।',
          'This is a short test, not a certificate. Work skill is checked through practical work.',
        )}
      </p>
    </div>
  )
}