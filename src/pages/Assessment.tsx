import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useLang } from '../i18n'
import VoiceBar from '../components/VoiceBar'



type Question = {
  id: number; skill_hi: string; skill_en: string
  prompt_hi: string; prompt_en: string; options: [string, string][]
}
type Result = { skill: string; skill_hi: string; skill_en: string; score: number; total: number }

const roles = [
  ['solar', 'सोलर', 'Solar'],
  ['ev', 'इलेक्ट्रिक गाड़ी', 'Electric vehicles'],
  ['electrical', 'बिजली का काम', 'Electrical work'],
  ['waste', 'कचरा रीसाइक्लिंग', 'Waste recycling'],
]
const big = 'min-h-14 w-full rounded-lg border border-ink/30 bg-white px-4 text-left text-lg'
const primary = 'min-h-12 rounded-md bg-leaf px-8 font-semibold text-white disabled:opacity-50'

export default function Assessment() {
  const { t, lang } = useLang()
  const [role, setRole] = useState('')
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [index, setIndex] = useState(0)
  const [results, setResults] = useState<Result[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
    const [params] = useSearchParams()
  useEffect(() => {
    const r = params.get('role')
    if (r && roles.some((x) => x[0] === r)) start(r)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function start(next: string) {
    setBusy(true); setFailed(false)
    const { data, error } = await supabase
      .from('assessment_questions')
      .select('id, skill_hi, skill_en, prompt_hi, prompt_en, options')
      .eq('role', next)
      .order('id')
    setBusy(false)
    if (error || !data?.length) return setFailed(true)
    setQuestions(data as Question[]); setAnswers({}); setIndex(0); setResults(null); setRole(next)
  }

  async function submit() {
    setBusy(true); setFailed(false)
    const sent = await supabase.rpc('submit_assessment', { p_role: role, p_answers: answers })
    const read = sent.error ? null : await supabase
      .from('assessment_results')
      .select('skill, skill_hi, skill_en, score, total')
      .eq('role', role)
    setBusy(false)
    if (!read || read.error) return setFailed(true)
    setResults(read.data as Result[])
  }

  const error = failed && (
    <p role="alert">{t('नहीं हो पाया। फिर कोशिश करें।', 'That did not work. Try again.')}</p>
  )

  if (!role) {
    return (
      <div className="space-y-3">
        <h1 className="text-2xl font-bold">{t('किस काम का टेस्ट देंगे?', 'Which work do you want to test?')}</h1>
        {roles.map(([id, hi, en], i) => (
          <button key={id} onClick={() => start(id)} disabled={busy} className={big}>{i + 1}. {t(hi, en)}</button>
        ))}
        {error}
      </div>
    )
  }

  if (results) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">{t('आपका नतीजा', 'Your result')}</h1>
        <ul className="divide-y divide-ink/15">
          {results.map((r) => (
            <li key={r.skill} className="flex justify-between gap-4 py-3">
              <span className="font-semibold">{t(r.skill_hi, r.skill_en)}</span>
              <span className="whitespace-nowrap">{r.score} / {r.total} · {r.score === r.total ? t('सही जवाब', 'Answered correctly') : t('सीखना बाकी', 'Needs learning')}</span>
            </li>
          ))}
        </ul>
        <p>{t('यह छोटा टेस्ट है, सर्टिफ़िकेट नहीं। काम का हुनर प्रैक्टिकल से जाँचा जाता है।',
              'This is a short test, not a certificate. Work skill is checked through practical work.')}</p>
                <div className="flex flex-col gap-3 sm:flex-row">
          <Link to="/careers" className={`${primary} inline-flex items-center justify-center`}>
            {t('करियर सुझाव देखें', 'See career suggestions')}
          </Link>
          <button onClick={() => setRole('')} className="min-h-12 px-4 underline">
            {t('दूसरा टेस्ट', 'Another test')}
          </button>
        </div>
      </div>
    )
  }

  const q = questions[index]
  const last = index === questions.length - 1

  return (
    <div className="space-y-4">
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
      <VoiceBar key={q.id} lang={lang}
      prompt={t(q.prompt_hi, q.prompt_en)}
      options={q.options.map(([hi, en]) => t(hi, en))}
      onPick={(i) => setAnswers((a) => ({ ...a, [q.id]: i }))} />
      {error}
      <div className="flex justify-between">
        <button onClick={() => (index ? setIndex(index - 1) : setRole(''))} className="min-h-12 px-4 underline">
          {t('पीछे', 'Back')}
        </button>
        <button disabled={busy || answers[q.id] === undefined}
          onClick={() => (last ? submit() : setIndex(index + 1))} className={primary}>
          {last ? t('जमा करें', 'Submit') : t('आगे', 'Next')}
        </button>
      </div>
    </div>
  )
}