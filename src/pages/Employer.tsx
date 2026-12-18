import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { useLang } from '../i18n'
import Applicants from '../components/Applicants'

type Emp = { id: string; name: string; district: string; review_status: string }
type Vac = { id: string; title_en: string; district: string; status: string; expires_on: string }
type Role = { role: string; title_en: string; title_hi: string }

const field = 'min-h-12 w-full rounded-md border border-ink/30 bg-white px-3'
const btn = 'min-h-12 w-full rounded-md bg-leaf px-6 font-semibold text-white disabled:opacity-50'
const card = 'space-y-3 rounded-card border border-ink/15 bg-white p-4 shadow-card'

export default function Employer() {
  const { t } = useLang()
  const [state, setState] = useState<'loading' | 'error' | 'ok'>('loading')
  const [emp, setEmp] = useState<Emp | null>(null)
  const [vacs, setVacs] = useState<Vac[]>([])
  const [roles, setRoles] = useState<Role[]>([])
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  const load = useCallback(async () => {
    const { data: auth } = await supabase.auth.getUser()
    if (!auth.user) return setState('error')
    const e = await supabase.from('employers')
      .select('id, name, district, review_status').eq('owner_id', auth.user.id).maybeSingle()
    if (e.error) return setState('error')
    setEmp(e.data as Emp | null)
    if (e.data) {
      const [v, r] = await Promise.all([
        supabase.from('vacancies').select('id, title_en, district, status, expires_on')
          .eq('employer_id', e.data.id).order('expires_on', { ascending: false }),
        supabase.from('job_roles').select('role, title_en, title_hi'),
      ])
      if (v.error || r.error) return setState('error')
      setVacs(v.data as Vac[])
      setRoles(r.data as Role[])
    }
    setState('ok')
  }, [])

  useEffect(() => { load() }, [load])

  async function submit(ev: FormEvent<HTMLFormElement>, fn: string) {
    ev.preventDefault()
    const form = ev.currentTarget
    setBusy(true); setMsg('')
    const { error } = await supabase.rpc(fn, Object.fromEntries(new FormData(form)))
    if (error) setMsg(error.message)
    else { form.reset(); await load() }
    setBusy(false)
  }

  if (state === 'loading') return <p>{t('लोड हो रहा है…', 'Loading…')}</p>
  if (state === 'error')
    return <p role="alert">{t('नहीं हो पाया। फिर कोशिश करें।', 'That did not work. Try again.')}</p>

  if (!emp)
    return (
      <form onSubmit={(e) => submit(e, 'register_employer')} className={card}>
        <h1 className="text-2xl font-bold">{t('नियोक्ता पंजीकरण', 'Register as employer')}</h1>
        <input name="p_name" required maxLength={80} placeholder={t('संस्था का नाम', 'Organisation name')} className={field} />
        <input name="p_district" required maxLength={80} placeholder={t('ज़िला', 'District')} className={field} />
        <input name="p_contact" required maxLength={80} placeholder={t('संपर्क (फ़ोन या ईमेल)', 'Contact (phone or email)')} className={field} />
        {msg && <p role="alert" className="text-sm text-red-700">{msg}</p>}
        <button disabled={busy} className={btn}>{t('भेजें', 'Submit')}</button>
      </form>
    )

  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{emp.name}</h1>
      <p>{t('जाँच की स्थिति', 'Review status')}: <b>{emp.review_status}</b></p>
      {emp.review_status !== 'approved' && (
        <p className="text-sm">{t('एडमिन की मंज़ूरी तक आपकी नौकरियाँ उम्मीदवारों को नहीं दिखेंगी।',
          'Candidates will not see your vacancies until an admin approves you.')}</p>
      )}

      {emp.review_status !== 'rejected' && (
        <form onSubmit={(e) => submit(e, 'create_vacancy')} className={card}>
          <h2 className="text-xl font-bold">{t('नई नौकरी', 'New vacancy')}</h2>
          <select name="p_role" required defaultValue="" className={field}>
            <option value="" disabled>{t('काम चुनें', 'Choose role')}</option>
            {roles.map((r) => <option key={r.role} value={r.role}>{t(r.title_hi, r.title_en)}</option>)}
          </select>
          <input name="p_title" required maxLength={100} placeholder={t('नौकरी का नाम', 'Job title')} className={field} />
          <input name="p_district" required defaultValue={emp.district} placeholder={t('ज़िला (अंग्रेज़ी)', 'District (English)')} className={field} />
          <input name="p_district_hi" placeholder={t('ज़िला (हिंदी)', 'District (Hindi)')} className={field} />
          <input name="p_pay" required maxLength={60} placeholder={t('वेतन, जैसे ₹12,000–15,000/महीना', 'Pay, e.g. ₹12,000–15,000/month')} className={field} />
          <select name="p_availability" className={field}>
            <option value="full">{t('पूरा समय', 'Full time')}</option>
            <option value="part">{t('आधा समय', 'Part time')}</option>
          </select>
          <input name="p_licence" maxLength={80} placeholder={t('ज़रूरी लाइसेंस (न हो तो खाली छोड़ें)', 'Required licence (leave empty if none)')} className={field} />
          <label className="block text-sm font-semibold">
            {t('आख़िरी तारीख', 'Expires on')}
            <input type="date" name="p_expires" required min={today} className={field} />
          </label>
          {msg && <p role="alert" className="text-sm text-red-700">{msg}</p>}
          <button disabled={busy} className={btn}>{t('समीक्षा के लिए भेजें', 'Send for review')}</button>
        </form>
      )}
      {emp.review_status === 'approved' && <Applicants />}
      <h2 className="text-xl font-bold">{t('आपकी नौकरियाँ', 'Your vacancies')}</h2>
      {vacs.length === 0 && <p>{t('अभी कोई नौकरी नहीं। ऊपर से पहली जोड़ें।', 'No vacancies yet. Add your first one above.')}</p>}
      <ul className="space-y-3">
        {vacs.map((v) => (
          <li key={v.id} className={card}>
            <p className="font-bold">{v.title_en}</p>
            <p className="text-sm">{v.district}, {v.expires_on}</p>
            <p className="text-sm font-semibold">{v.status}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}