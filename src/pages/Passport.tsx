import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useLang } from '../i18n'
import PassportCard, { type PassportRow } from '../components/PassportCard'

type Prof = { name: string; district: string; experience: string; share_passport: boolean }
const primary = 'min-h-12 rounded-md bg-leaf px-8 font-semibold text-white disabled:opacity-50'

export default function Passport() {
  const { t } = useLang()
  const [state, setState] = useState<'loading' | 'ready' | 'error' | 'noprofile'>('loading')
  const [prof, setProf] = useState<Prof | null>(null)
  const [rows, setRows] = useState<PassportRow[]>([])
  const [titles, setTitles] = useState<Record<string, [string, string]>>({})
  const [saving, setSaving] = useState(false)
  const [saveErr, setSaveErr] = useState(false)

  useEffect(() => {
    let alive = true
    ;(async () => {
      const [p, r, j] = await Promise.all([
        supabase.from('candidate_profiles').select('name, district, experience, share_passport').maybeSingle(),
        supabase.from('assessment_results').select('role, skill, skill_hi, skill_en, score, total'),
        supabase.from('job_roles').select('role, title_hi, title_en'),
      ])
      if (!alive) return
      if (p.error || r.error || j.error) return setState('error')
      if (!p.data) return setState('noprofile')
      setProf(p.data as Prof)
      setRows((r.data ?? []) as PassportRow[])
      setTitles(Object.fromEntries((j.data ?? []).map((x) => [x.role, [x.title_hi, x.title_en]])))
      setState('ready')
    })()
    return () => { alive = false }
  }, [])

  async function toggle(next: boolean) {
    if (!prof) return
    setSaving(true); setSaveErr(false)
    const { data: u } = await supabase.auth.getUser()
    const { error } = u.user
      ? await supabase.from('candidate_profiles').update({ share_passport: next }).eq('user_id', u.user.id)
      : { error: new Error('not signed in') }
    setSaving(false)
    if (error) return setSaveErr(true)
    setProf({ ...prof, share_passport: next })
  }

  if (state === 'loading') return <p>{t('लोड हो रहा है...', 'Loading...')}</p>
  if (state === 'error') return <p role="alert">{t('डेटा लोड नहीं हो सका। दोबारा कोशिश करें।', 'Could not load data. Please try again.')}</p>
  if (state === 'noprofile' || !prof) {
    return (
      <div className="space-y-4">
        <p>{t('पहले अपनी प्रोफ़ाइल बनाएँ।', 'Create your profile first.')}</p>
        <Link to="/profile" className={`${primary} inline-flex items-center`}>{t('प्रोफ़ाइल', 'Profile')}</Link>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <PassportCard name={prof.name} district={prof.district} experience={prof.experience} rows={rows} roleTitles={titles} />
      <section className="rounded-lg border border-ink/20 bg-white p-4">
        <label className="flex min-h-12 items-start gap-3 text-lg">
          <input type="checkbox" checked={prof.share_passport} disabled={saving}
            onChange={(e) => toggle(e.target.checked)} className="mt-1 size-6" />
          <span>{t('नियोक्ताओं को मेरा पासपोर्ट देखने दें', 'Let employers see my passport')}</span>
        </label>
        <p className="mt-1 text-sm">
          {t('बंद रहने पर कोई नियोक्ता इसे नहीं देख सकता। आप कभी भी बदल सकते हैं।',
             'When off, no employer can see it. You can change this anytime.')}
        </p>
        {saveErr && <p role="alert" className="text-red-700">{t('सेव नहीं हुआ।', 'Not saved.')}</p>}
      </section>
      <Link to="/assessment" className="inline-flex min-h-12 items-center underline">{t('और टेस्ट दें', 'Take more tests')}</Link>
    </div>
  )
}