import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { HandHelping, ShieldCheck } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useLang } from '../i18n'
import { type Req, type Result } from '../lib/skillGap'
import PassportCard, { type PassportRow } from '../components/PassportCard'
import { recommend, type Recommendation, type RoleInfo } from '../lib/recommend'

type Step = 'gate' | 'consent' | 'profile' | 'review' | 'pick' | 'quiz' | 'done'
type Option = [value: string, hi: string, en: string]
type Question = {
  id: number; prompt_hi: string; prompt_en: string; options: [string, string][]
}

const empty = { name: '', district: '', education: '', experience: '', interest: '', availability: '' }
type Field = keyof typeof empty

const options: Partial<Record<Field, Option[]>> = {
  education: [
    ['below10', '10वीं से कम', 'Below 10th'],
    ['10', '10वीं पास', '10th pass'],
    ['12', '12वीं पास', '12th pass'],
    ['iti', 'ITI / डिप्लोमा', 'ITI / Diploma'],
    ['graduate', 'ग्रेजुएट', 'Graduate'],
  ],
  interest: [
    ['solar', 'सोलर', 'Solar'],
    ['ev', 'इलेक्ट्रिक गाड़ी', 'Electric vehicles'],
    ['electrical', 'बिजली का काम', 'Electrical work'],
    ['waste', 'कचरा रीसाइक्लिंग', 'Waste recycling'],
  ],
  availability: [
    ['full', 'पूरा दिन', 'Full time'],
    ['part', 'आधा दिन', 'Part time'],
  ],
}
const labels: Record<Field, [string, string]> = {
  name: ['उम्मीदवार का नाम', "Candidate's name"],
  district: ['ज़िला', 'District'],
  education: ['पढ़ाई', 'Education'],
  experience: ['पहले कौन सा काम किया है? (ज़रूरी नहीं)', 'Past work (optional)'],
  interest: ['किस काम में रुचि है?', 'What work interests them?'],
  availability: ['कितना समय दे सकते हैं?', 'When can they work?'],
}
const steps: Field[][] = [
  ['name', 'district', 'education'],
  ['experience', 'interest', 'availability'],
]

const input = 'mt-1 min-h-12 w-full rounded-md border border-ink/30 bg-white px-3 text-lg'
const primary = 'min-h-12 rounded-md bg-leaf px-8 font-semibold text-white disabled:opacity-50'
const big = 'min-h-14 w-full rounded-lg border border-ink/30 bg-white px-4 text-left text-lg'
const IDLE_MS = 5 * 60 * 1000

export default function AssistedRegister() {
  const { t } = useLang()
  const nav = useNavigate()
  const [step, setStep] = useState<Step>('gate')
  const [isOp, setIsOp] = useState<boolean | null>(null)
  const [who, setWho] = useState('')
  const [opErr, setOpErr] = useState('')
  const [consent, setConsent] = useState(false)
  const [data, setData] = useState(empty)
  const [part, setPart] = useState(0)
  const [candidate, setCandidate] = useState<string | null>(null)
  const [role, setRole] = useState('')
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [index, setIndex] = useState(0)
  const [recs, setRecs] = useState<Recommendation[] | null>(null)
  const [passRows, setPassRows] = useState<PassportRow[]>([])
  const [titles, setTitles] = useState<Record<string, [string, string]>>({})
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  // operator check (server decides; this is only for showing the right screen)
  useEffect(() => {
    void supabase.auth.getUser().then(({ data: u }) => setWho(u.user?.email ?? ''))
    supabase.rpc('is_operator').then(({ data: ok, error }) => {
      setOpErr(error ? error.message : '')
      setIsOp(!error && ok === true)
      if (!error && ok === true) setStep('consent')
    })
  }, [])

  // shared-device safety: auto logout after 5 min of no activity
  useEffect(() => {
    let timer = window.setTimeout(out, IDLE_MS)
    function out() { void supabase.auth.signOut() }
    const reset = () => { window.clearTimeout(timer); timer = window.setTimeout(out, IDLE_MS) }
    const evs = ['click', 'keydown', 'touchstart']
    evs.forEach((e) => window.addEventListener(e, reset))
    return () => { window.clearTimeout(timer); evs.forEach((e) => window.removeEventListener(e, reset)) }
  }, [])

  const set = (k: Field, v: string) => setData((d) => ({ ...d, [k]: v }))
  const error = failed && (
    <p role="alert" className="text-red-700">{t('नहीं हो पाया। फिर कोशिश करें।', 'That did not work. Try again.')}</p>
  )

  function nextPart(e: FormEvent) {
    e.preventDefault()
    if (part < steps.length - 1) setPart(part + 1)
    else setStep('review')
  }

  // candidate has read the details and said yes -> create (consent time set by server) + confirm
  async function confirmAndCreate() {
    setBusy(true); setFailed(false)
    const made = await supabase.rpc('create_assisted_candidate', {
      p_name: data.name.trim(), p_district: data.district.trim(), p_education: data.education,
      p_experience: data.experience.trim(), p_interest: data.interest, p_availability: data.availability,
    })
    if (made.error || !made.data) { setBusy(false); return setFailed(true) }
    const id = made.data as string
    const conf = await supabase.rpc('confirm_assisted_candidate', { p_candidate: id })
    setBusy(false)
    if (conf.error) return setFailed(true)
    setCandidate(id); setStep('pick')
  }

  async function startQuiz(r: string) {
    setBusy(true); setFailed(false)
    const { data: qs, error: e } = await supabase
      .from('assessment_questions')
      .select('id, prompt_hi, prompt_en, options')
      .eq('role', r).order('id')
    setBusy(false)
    if (e || !qs?.length) return setFailed(true)
    setQuestions(qs as Question[]); setAnswers({}); setIndex(0); setRole(r); setStep('quiz')
  }

  async function submitQuiz() {
    setBusy(true); setFailed(false)
    const { error: e } = await supabase.rpc('submit_assisted_assessment', {
      p_candidate: candidate, p_role: role, p_answers: answers,
    })
    setBusy(false)
    if (e) return setFailed(true)
    setStep('pick')
  }

  async function showResult() {
    setBusy(true); setFailed(false)
    const [roles, reqs, res] = await Promise.all([
      supabase.from('job_roles').select('*'),
      supabase.from('role_skill_requirements').select('*'),
      supabase.from('assisted_results').select('role, skill, skill_hi, skill_en, score, total').eq('candidate_id', candidate),
    ])
    setBusy(false)
    if (roles.error || reqs.error || res.error) return setFailed(true)
    setRecs(recommend(roles.data as RoleInfo[], reqs.data as Req[], res.data as Result[], data.interest))
    setPassRows(res.data as PassportRow[])
    setTitles(Object.fromEntries((roles.data as RoleInfo[]).map((x) => [x.role, [x.title_hi, x.title_en]])))
    setStep('done')
  }

  async function finish() {
    await supabase.auth.signOut()   // shared device: clear operator session
    nav('/login', { replace: true })
  }

  const banner = step !== 'gate' && (
    <div role="status" className="mb-4 flex items-center gap-2 rounded-lg bg-saffron-100 px-3 py-2 text-sm font-semibold">
      <HandHelping size={18} aria-hidden />
      {t('आप किसी और की ओर से रजिस्टर कर रहे हैं', 'You are registering on behalf of a candidate')}
    </div>
  )

  if (step === 'gate') {
    if (isOp === null) return <p>{t('लोड हो रहा है...', 'Loading...')}</p>
    return (
      <div role="alert" className="space-y-4">
        <h1 className="text-2xl font-bold">{t('सिर्फ़ अधिकृत सहायकों के लिए', 'For authorised helpers only')}</h1>
        <p>{t('इस खाते को सहायक की मंज़ूरी नहीं मिली है।', 'This account is not an approved helper account.')}</p>
        <p className="text-sm">{t('लॉगिन:', 'Signed in as:')} <strong>{who || '-'}</strong></p>
        {opErr && <p className="text-sm text-red-700">Error: {opErr}</p>}
        <Link to="/profile" className={`${primary} inline-flex items-center`}>{t('अपनी प्रोफ़ाइल पर जाएँ', 'Go to my profile')}</Link>
      </div>
    )
  }

  if (step === 'consent') {
    return (
      <div className="space-y-4">
        {banner}
        <h1 className="text-2xl font-bold">{t('पहले सहमति लें', 'Get consent first')}</h1>
        <p>{t(
          'उम्मीदवार को समझाएँ: उनकी जानकारी सिर्फ़ करियर सुझाव के लिए इस्तेमाल होगी, और उनकी मर्ज़ी के बिना किसी नियोक्ता को नहीं दिखेगी। यह सेवा मुफ़्त है।',
          'Explain to the candidate: their details are used only for career suggestions and are never shown to an employer without their permission. This service is free.')}</p>
        <label className="flex min-h-12 items-start gap-3 text-lg">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 size-6" />
          <span>{t('उम्मीदवार ने समझ लिया है और अपनी सहमति दी है', 'The candidate understood and gave consent')}</span>
        </label>
        <button disabled={!consent} onClick={() => setStep('profile')} className={primary}>{t('आगे', 'Next')}</button>
      </div>
    )
  }

  if (step === 'profile') {
    return (
      <form onSubmit={nextPart} className="space-y-4">
        {banner}
        <p>{t('कदम', 'Step')} {part + 1} / {steps.length}</p>
        {steps[part].map((k) => (
          <label key={k} className="block font-semibold">
            {t(...labels[k])}
            {options[k] ? (
              <select required value={data[k]} onChange={(e) => set(k, e.target.value)} className={input}>
                <option value="">{t('चुनें', 'Choose')}</option>
                {options[k]!.map(([v, hi, en]) => <option key={v} value={v}>{t(hi, en)}</option>)}
              </select>
            ) : (
              <input required={k !== 'experience'} pattern={k !== 'experience' ? '.*\\S.*' : undefined}
                maxLength={k === 'experience' ? 200 : 80} value={data[k]}
                onChange={(e) => set(k, e.target.value)} className={input} />
            )}
          </label>
        ))}
        <div className="flex justify-between">
          <button type="button" onClick={() => (part ? setPart(part - 1) : setStep('consent'))} className="min-h-12 px-4 underline">
            {t('पीछे', 'Back')}
          </button>
          <button className={primary}>{t('आगे', 'Next')}</button>
        </div>
      </form>
    )
  }

  if (step === 'review') {
    return (
      <div>
        {banner}
        <h1 className="text-2xl font-bold">{t('उम्मीदवार को पढ़कर सुनाएँ', 'Read this out to the candidate')}</h1>
        <dl className="my-4 divide-y divide-ink/15">
          {steps.flat().map((k) => {
            const m = options[k]?.find((o) => o[0] === data[k])
            return (
              <div key={k} className="py-3">
                <dt className="text-sm">{t(...labels[k])}</dt>
                <dd className="text-lg font-semibold">{m ? t(m[1], m[2]) : data[k] || '-'}</dd>
              </div>
            )
          })}
        </dl>
        {error}
        <div className="flex justify-between">
          <button onClick={() => { setPart(0); setStep('profile') }} disabled={busy} className="min-h-12 px-4 underline">
            {t('बदलें', 'Edit')}
          </button>
          <button onClick={confirmAndCreate} disabled={busy} className={primary}>
            {busy ? t('सेव हो रहा है...', 'Saving...') : t('उम्मीदवार ने सही माना', 'Candidate confirms')}
          </button>
        </div>
      </div>
    )
  }

  if (step === 'pick') {
    return (
      <div className="space-y-3">
        {banner}
        <h1 className="text-2xl font-bold">{t('किस काम का टेस्ट?', 'Which work to test?')}</h1>
        {options.interest!.map(([v, hi, en]) => (
          <button key={v} onClick={() => startQuiz(v)} disabled={busy} className={big}>{t(hi, en)}</button>
        ))}
        {error}
        <button onClick={showResult} disabled={busy} className={`${primary} w-full`}>
          {t('नतीजा और करियर सुझाव देखें', 'See result and career suggestions')}
        </button>
      </div>
    )
  }

  if (step === 'quiz') {
    const q = questions[index]
    const last = index === questions.length - 1
    return (
      <div className="space-y-4">
        {banner}
        <p>{t('सवाल', 'Question')} {index + 1} / {questions.length}</p>
        <div className="h-2 overflow-hidden rounded-full bg-ink/10" role="progressbar"
          aria-valuemin={1} aria-valuemax={questions.length} aria-valuenow={index + 1}>
          <div className="h-full rounded-full bg-brand-500 transition-all duration-500"
            style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
        </div>
        <h1 className="text-xl font-bold">{t(q.prompt_hi, q.prompt_en)}</h1>
        {q.options.map(([hi, en], i) => (
          <button key={i} aria-pressed={answers[q.id] === i}
            onClick={() => setAnswers({ ...answers, [q.id]: i })}
            className={`${big} ${answers[q.id] === i ? 'border-leaf bg-brand-50 font-semibold ring-2 ring-leaf' : ''}`}>
            {t(hi, en)}
          </button>
        ))}
        {error}
        <div className="flex justify-between">
          <button onClick={() => (index ? setIndex(index - 1) : setStep('pick'))} className="min-h-12 px-4 underline">
            {t('पीछे', 'Back')}
          </button>
          <button disabled={busy || answers[q.id] === undefined}
            onClick={() => (last ? submitQuiz() : setIndex(index + 1))} className={primary}>
            {last ? t('जमा करें', 'Submit') : t('आगे', 'Next')}
          </button>
        </div>
      </div>
    )
  }

  // done
  return (
    <div className="space-y-4">
      {banner}
      <h1 className="text-2xl font-bold">{t('करियर सुझाव', 'Career suggestions')}</h1>
      {recs?.map((r) => (
        <section key={r.role.role} className="rounded-lg border border-ink/20 bg-white p-4">
          <h2 className="text-lg font-bold">{t(r.role.title_hi, r.role.title_en)}</h2>
          <p className="text-sm">
            {t('स्किल फ़िट', 'Skill fit')} {r.fit}% · {t('जाँच', 'Assessed')} {r.confidence}%
          </p>
          {r.strengths.length > 0 && (
            <p className="mt-2">{t('मज़बूत:', 'Strong:')} {r.strengths.map((s) => t(s.skill_hi, s.skill_en)).join(', ')}</p>
          )}
          {r.gaps.length > 0 && (
            <p className="mt-1">{t('सीखना बाकी:', 'Still to learn:')} {r.gaps.map((s) => t(s.skill_hi, s.skill_en)).join(', ')}</p>
          )}
          {r.role.safety_critical && (
            <p className="mt-2 flex gap-2 text-sm"><ShieldCheck size={18} aria-hidden className="shrink-0" />
              {t('यह जोखिम वाला काम है: निगरानी में प्रैक्टिकल ट्रेनिंग ज़रूरी है।',
                 'This is safety-critical work: supervised practical training is required.')}
            </p>
          )}
        </section>
      ))}
      <PassportCard name={data.name} district={data.district} experience={data.experience} rows={passRows} roleTitles={titles} />
      <p>{t('नौकरी की गारंटी नहीं है।', 'Jobs are not guaranteed.')}</p>
      {error}
      <button onClick={finish} className={primary}>{t('खत्म करें और लॉगआउट', 'Finish and log out')}</button>
    </div>
  )
}