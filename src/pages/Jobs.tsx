import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useLang } from '../i18n'
import ReportListing from '../components/ReportListing'
import { loadGapData } from '../lib/skillGap'
import { matchVacancies, type Match, type Profile, type Vacancy } from '../lib/matching'

type State = 'loading' | 'error' | 'noprofile' | 'ok'

function ApplyBox({ vacancyId, sample, applied }: { vacancyId: string; sample: boolean; applied: boolean }) {
  const { t } = useLang()
  const [st, setSt] = useState<'idle' | 'confirm' | 'busy' | 'done' | 'error'>(applied ? 'done' : 'idle')

  async function apply() {
    setSt('busy')
    const { error } = await supabase.from('applications').insert({ vacancy_id: vacancyId })
    setSt(!error || error.code === '23505' ? 'done' : 'error')
  }

  if (st === 'done')
    return (
      <p role="status" className="flex items-center gap-2 font-semibold text-brand-700">
        <Check size={18} aria-hidden />{t('आपने आवेदन कर दिया है', 'You have applied')}
      </p>
    )
  if (st === 'confirm' || st === 'busy' || st === 'error')
    return (
      <div className="space-y-2 rounded-md border border-ink/30 p-3">
        <p className="text-sm">
          {sample
            ? t('यह सैंपल नौकरी है। आवेदन सिर्फ़ डेमो में दर्ज होगा, किसी असली नियोक्ता को नहीं जाएगा।',
                'This is a sample vacancy. The application is recorded for the demo only; no real employer is notified.')
            : t('आवेदन करने पर आपकी जानकारी इस नियोक्ता को दिखेगी। आवेदन मुफ़्त है।',
                'Applying lets this employer see your details. Applying is free.')}
        </p>
        {st === 'error' && <p role="alert" className="text-sm text-red-700">{t('नहीं हो पाया। फिर कोशिश करें।', 'That did not work. Try again.')}</p>}
        <div className="flex gap-3">
          <button onClick={apply} disabled={st === 'busy'} className="min-h-12 rounded-md bg-leaf px-6 font-semibold text-white disabled:opacity-50">
            {st === 'busy' ? t('रुकिए...', 'Please wait...') : t('हाँ, आवेदन करें', 'Yes, apply')}
          </button>
          <button onClick={() => setSt('idle')} disabled={st === 'busy'} className="min-h-12 px-4 underline">{t('रद्द करें', 'Cancel')}</button>
        </div>
      </div>
    )
  return (
    <button onClick={() => setSt('confirm')} className="min-h-12 w-full rounded-md bg-leaf px-6 font-semibold text-white">
      {t('आवेदन करें (मुफ़्त)', 'Apply (free)')}
    </button>
  )
}

function Card({ m, applied }: { m: Match; applied: boolean }) {
  const { t } = useLang()
  const v = m.vacancy
  return (
    <li className="space-y-3 rounded-card border border-ink/15 bg-white p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold">{t(v.title_hi, v.title_en)}</h3>
          <p className="text-sm">{v.employers?.name} · {t(v.district_hi, v.district)}</p>
          <p className="text-sm">{v.pay_range}</p>
        </div>
        <div className="text-right">
          <p className={`rounded-full px-3 py-1 text-2xl font-bold ${m.score >= 70 ? 'bg-brand-100 text-brand-700' : m.score >= 40 ? 'bg-warn-100 text-warn-700' : 'bg-info-100 text-info-700'}`}>{m.score}%</p>
          <p className="text-xs">{t('मैच', 'match')}</p>
        </div>
      </div>

      {v.is_sample && (
        <span className="inline-block rounded-full bg-info-100 text-info-700 px-3 py-1 text-sm font-semibold">
          {t('सैंपल नौकरी (असली नहीं)', 'Sample vacancy (not real)')}
        </span>
      )}

      {m.blockers.map((b, i) => (
        <p key={i} role="alert" className="rounded-md border border-ink/30 p-3 text-sm font-semibold">
          {t(b.hi, b.en)}
        </p>
      ))}

      <ul className="space-y-1">
        {m.criteria.map((c) => (
          <li key={c.key} className="flex items-start gap-2 text-sm">
            {c.matched ? <Check size={18} className="text-brand-600" aria-hidden /> : <X size={18} className="text-danger-700" aria-hidden />}
            <span>{t(c.note.hi, c.note.en)}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs">
        {t('अनुभव का स्कोर नहीं लगाया (डेटा कम है)।', 'Experience is not scored (limited data).')}
      </p>

      {m.safetyCritical && (
        <p className="text-sm font-semibold">
          {t('यह जोखिम वाला काम है। ऑनलाइन टेस्ट प्रैक्टिकल ट्रेनिंग की जगह नहीं लेता।',
             'This is safety-critical work. An online test is not a substitute for practical training.')}
        </p>
      )}
            {m.eligible && <ApplyBox vacancyId={v.id} sample={v.is_sample} applied={applied} />}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
        <ReportListing vacancyId={v.id} />
        <Link to={`/careers/${v.role}`} className="inline-flex min-h-12 items-center underline">
          {t('स्किल गैप देखें', 'See skill gap')}
        </Link>
      </div>
    </li>
  )
}

export default function Jobs() {
  const { t } = useLang()
  const [state, setState] = useState<State>('loading')
  const [matches, setMatches] = useState<Match[]>([])
  const [applied, setApplied] = useState<Set<string>>(new Set())

  useEffect(() => {
    ;(async () => {
      try {
        const { data: p, error: pe } = await supabase
          .from('candidate_profiles').select('district, availability, interest').maybeSingle()
        if (pe) throw pe
        if (!p) return setState('noprofile')

        const [gap, vac, apps] = await Promise.all([
          loadGapData(),
          supabase.from('vacancies').select('*, employers(name)'),
          supabase.from('applications').select('vacancy_id'),
        ])
        if (vac.error || apps.error) throw vac.error ?? apps.error
        setApplied(new Set((apps.data ?? []).map((a) => a.vacancy_id as string)))

        const safety = new Set<string>(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (gap.roles as any[]).filter((r) => r.safety_critical).map((r) => r.role),
        )
        setMatches(matchVacancies(vac.data as Vacancy[], p as Profile, gap.reqs, gap.results, safety))
        setState('ok')
      } catch {
        setState('error')
      }
    })()
  }, [])

  if (state === 'loading') return <p>{t('लोड हो रहा है…', 'Loading…')}</p>
  if (state === 'error')
    return <p role="alert">{t('नहीं हो पाया। फिर कोशिश करें।', 'That did not work. Try again.')}</p>
  if (state === 'noprofile')
    return (
      <div className="space-y-3">
        <p>{t('पहले अपनी प्रोफ़ाइल भरें।', 'Please complete your profile first.')}</p>
        <Link to="/profile" className="inline-flex min-h-12 items-center underline">
          {t('प्रोफ़ाइल खोलें', 'Open profile')}
        </Link>
      </div>
    )

  const eligible = matches.filter((m) => m.eligible)
  const blocked = matches.filter((m) => !m.eligible)

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('आपके लिए नौकरियाँ', 'Jobs for you')}</h1>
      <p className="text-sm">
        {t('ये सैंपल नौकरियाँ हैं। किसी भी नौकरी के लिए आपसे कोई फ़ीस नहीं ली जाती। मैच प्रतिशत सिर्फ़ एक अंदाज़ा है, चुनाव एम्प्लॉयर करता है।',
           'These are sample vacancies. You are never charged a fee for any job. The match % is only an estimate; the employer decides.')}
      </p>

      {eligible.length === 0 && (
        <p>{t('अभी कोई नौकरी नहीं मिली।', 'No matching vacancies right now.')}</p>
      )}
      <ul className="space-y-4">{eligible.map((m) => <Card key={m.vacancy.id} m={m} applied={applied.has(m.vacancy.id)} />)}</ul>

      {blocked.length > 0 && (
        <>
          <h2 className="text-xl font-bold">{t('अभी पात्र नहीं', 'Not eligible yet')}</h2>
          <ul className="space-y-4">{blocked.map((m) => <Card key={m.vacancy.id} m={m} applied={false} />)}</ul>
        </>
      )}
    </div>
  )
}