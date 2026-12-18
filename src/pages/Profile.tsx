import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { useLang } from '../i18n'
import VoiceFill, { type Parsed } from '../components/VoiceFill'

const empty = { name: '', district: '', education: '', experience: '', interest: '', availability: '' }
type Field = keyof typeof empty
type Option = [value: string, hi: string, en: string]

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
  name: ['आपका नाम', 'Your name'],
  district: ['आपका ज़िला', 'Your district'],
  education: ['पढ़ाई', 'Education'],
  experience: ['पहले कौन सा काम किया है? (ज़रूरी नहीं)', 'Past work (optional)'],
  interest: ['किस काम में रुचि है?', 'What work interests you?'],
  availability: ['कितना समय दे सकते हैं?', 'When can you work?'],
}

const steps: Field[][] = [
  ['name', 'district', 'education'],
  ['experience', 'interest', 'availability'],
]
const review = steps.length

const input = 'mt-1 min-h-12 w-full rounded-md border border-ink/30 bg-white px-3 text-lg'
const primary = 'min-h-12 rounded-md bg-leaf px-8 font-semibold text-white disabled:opacity-60'

export default function Profile() {
  const { t } = useLang()
  const [data, setData] = useState(empty)
  const [step, setStep] = useState(0)
  const [load, setLoad] = useState<'loading' | 'ready' | 'error'>('loading')
  const [save, setSave] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [ai, setAi] = useState<Field[]>([])

  useEffect(() => {
    supabase
      .from('candidate_profiles')
      .select('name, district, education, experience, interest, availability')
      .maybeSingle()
      .then(({ data: row, error }) => {
        if (error) return setLoad('error')
        if (row) {
          setData(row)
          setStep(review)
          setSave('saved')
        }
        setLoad('ready')
      })
  }, [])

  const set = (key: Field, value: string) => {
    setData((d) => ({ ...d, [key]: value }))
    setAi((a) => a.filter((k) => k !== key))
    setSave('idle')
  }

  function applyAi(p: Parsed) {
    const found = (Object.keys(p) as (keyof Parsed)[]).filter((k) => p[k])
    setData((d) => ({ ...d, ...Object.fromEntries(found.map((k) => [k, p[k] as string])) }))
    setAi(found)
    setSave('idle')
  }

  function next(e: FormEvent) {
    e.preventDefault()
    setStep((s) => s + 1)
  }

  async function saveProfile() {
    setSave('saving')
    const { error } = await supabase.from('candidate_profiles').upsert({
      ...data,
      name: data.name.trim(),
      district: data.district.trim(),
    })
    setSave(error ? 'error' : 'saved')
  }

  if (load === 'loading') return <p>{t('लोड हो रहा है...', 'Loading...')}</p>

  if (load === 'error') {
    return (
      <div role="alert" className="space-y-4">
        <p>{t('जानकारी लोड नहीं हुई। इंटरनेट जाँचें।', 'Could not load your details. Check your internet.')}</p>
        <button onClick={() => window.location.reload()} className={primary}>
          {t('फिर कोशिश करें', 'Try again')}
        </button>
      </div>
    )
  }

  if (step === review) {
    return (
      <div>
        <h1 className="text-2xl font-bold">{t('अपनी जानकारी जाँचें', 'Check your details')}</h1>
        <dl className="my-4 divide-y divide-ink/15">
          {steps.flat().map((key) => {
            const match = options[key]?.find((o) => o[0] === data[key])
            return (
              <div key={key} className="py-3">
                <dt className="text-sm">{t(...labels[key])}</dt>
                <dd className="text-lg font-semibold">
                  {match ? t(match[1], match[2]) : data[key] || '-'}
                  {ai.includes(key) && (
                    <span className="ml-2 text-xs font-normal text-ink/60">
                      {t('AI ने भरा, जाँचें', 'Filled by AI, please check')}
                    </span>
                  )}
                </dd>
              </div>
            )
          })}
        </dl>
        <p role="status" className="mb-3">
          {save === 'saved' && t('जानकारी सेव है।', 'Your details are saved.')}
          {save === 'error' && t('सेव नहीं हुआ। फिर कोशिश करें।', 'Not saved. Try again.')}
        </p>
        <div className="flex justify-between">
          <button onClick={() => setStep(0)} disabled={save === 'saving'} className="min-h-12 px-4 underline">
            {t('बदलें', 'Edit')}
          </button>
          <button onClick={saveProfile} disabled={save === 'saving' || save === 'saved'} className={primary}>
            {save === 'saving' ? t('सेव हो रहा है...', 'Saving...') : t('सेव करें', 'Save')}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {step === 0 && (
        <>
          <VoiceFill onResult={applyAi} />
          <p className="text-center font-semibold text-ink/70">{t('या हाथ से भरें', 'Or fill manually')}</p>
        </>
      )}

      <form onSubmit={next} className="space-y-4">
        <p>{t('कदम', 'Step')} {step + 1} / {steps.length}</p>

        {steps[step].map((key) => (
          <label key={key} className="block font-semibold">
            {t(...labels[key])}
            {ai.includes(key) && (
              <span className="ml-2 text-xs font-normal text-leaf">
                {t('AI ने भरा, जाँचें', 'Filled by AI, please check')}
              </span>
            )}
            {options[key] ? (
              <select required value={data[key]} onChange={(e) => set(key, e.target.value)} className={input}>
                <option value="">{t('चुनें', 'Choose')}</option>
                {options[key].map(([value, hi, en]) => (
                  <option key={value} value={value}>{t(hi, en)}</option>
                ))}
              </select>
            ) : (
              <input
                required={key !== 'experience'}
                pattern={key !== 'experience' ? '.*\\S.*' : undefined}
                maxLength={80}
                value={data[key]}
                onChange={(e) => set(key, e.target.value)}
                className={input}
              />
            )}
          </label>
        ))}

        <div className="flex justify-between">
          {step > 0 ? (
            <button type="button" onClick={() => setStep(step - 1)} className="min-h-12 px-4 underline">
              {t('पीछे', 'Back')}
            </button>
          ) : <span />}
          <button className={primary}>{t('आगे', 'Next')}</button>
        </div>
      </form>
    </div>
  )
}