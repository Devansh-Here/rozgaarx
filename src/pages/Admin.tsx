import { useCallback, useEffect, useState } from 'react'
import { Check, Clock, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useLang } from '../i18n'
import EmployerReview from '../components/EmployerReview'

type Status = 'pending' | 'approved' | 'rejected'
type Row = {
  id: string; title_en: string; title_hi: string
  district: string; district_hi: string; is_sample: boolean
  status: Status
  employers: { name: string; review_status: string } | null
}
type Report = { id: number; vacancy_id: string; reason: string; note: string }

const reasons: Record<string, [string, string]> = {
  asked_money: ['पैसे माँगे गए', 'Asked for money'],
  fake: ['नकली लगती है', 'Looks fake'],
  misleading: ['भ्रामक जानकारी', 'Misleading details'],
  other: ['कुछ और', 'Other'],
}
const order: Record<Status, number> = { pending: 0, approved: 1, rejected: 2 }
const btn = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-ink/30 px-5 font-semibold disabled:opacity-50'

export default function Admin() {
  const { t } = useLang()
  const [state, setState] = useState<'loading' | 'error' | 'denied' | 'ok'>('loading')
  const [rows, setRows] = useState<Row[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    try {
      const { data: isAdmin, error: ae } = await supabase.rpc('is_admin')
      if (ae) throw ae
      if (!isAdmin) return setState('denied')
      const [v, r] = await Promise.all([
        supabase.from('vacancies')
          .select('id, title_en, title_hi, district, district_hi, is_sample, status, employers(name, review_status)')
          .order('title_en'),
        supabase.from('reports').select('id, vacancy_id, reason, note').eq('status', 'open'),
      ])
      if (v.error || r.error) throw v.error || r.error
      setRows(v.data as unknown as Row[])
      setReports(r.data as Report[])
      setState('ok')
    } catch {
      setState('error')
    }
  }, [])

  useEffect(() => { load() }, [load])

  async function setStatus(id: string, status: Status) {
    setBusy(true); setFailed(false)
    const { error } = await supabase.from('vacancies').update({ status }).eq('id', id)
    if (error) setFailed(true)
    await load()
    setBusy(false)
  }

  async function markReviewed(id: number) {
    setBusy(true); setFailed(false)
    const { error } = await supabase.from('reports').update({ status: 'reviewed' }).eq('id', id)
    if (error) setFailed(true)
    await load()
    setBusy(false)
  }

  if (state === 'loading') return <p>{t('लोड हो रहा है…', 'Loading…')}</p>
  if (state === 'error')
    return <p role="alert">{t('नहीं हो पाया। फिर कोशिश करें।', 'That did not work. Try again.')}</p>
  if (state === 'denied')
    return <p role="alert">{t('यह पेज सिर्फ़ एडमिन के लिए है।', 'This page is for admins only.')}</p>

  const sorted = [...rows].sort((a, b) => order[a.status] - order[b.status])

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('नौकरियों की समीक्षा', 'Vacancy review')}</h1>
      <p className="text-sm">
        {t('मंज़ूर की गई नौकरी ही उम्मीदवारों को दिखती है। रद्द करने पर वह तुरंत हट जाती है।',
           'Only approved vacancies are shown to candidates. Rejecting removes a vacancy immediately.')}
      </p>
      <EmployerReview />
      {failed && <p role="alert">{t('बदलाव नहीं हो पाया।', 'The change did not save.')}</p>}

      <ul className="space-y-4">
        {sorted.map((v) => {
          const rep = reports.filter((r) => r.vacancy_id === v.id)
          return (
            <li key={v.id} className="space-y-3 rounded-card border border-ink/15 bg-white p-4 shadow-card">
              <div>
                <h2 className="text-lg font-bold">{t(v.title_hi, v.title_en)}</h2>
                <p className="text-sm">{v.employers?.name} · {t(v.district_hi, v.district)}</p>
                <p className="text-sm">
                  {t('एम्प्लॉयर की जाँच', 'Employer review')}: {v.employers?.review_status}
                  {v.is_sample && ` · ${t('सैंपल', 'Sample')}`}
                </p>
              </div>

              <p className="inline-flex items-center gap-2 font-semibold">
                {v.status === 'pending' && <><Clock size={18} aria-hidden /> {t('समीक्षा बाकी', 'Pending')}</>}
                {v.status === 'approved' && <><Check size={18} aria-hidden /> {t('मंज़ूर', 'Approved')}</>}
                {v.status === 'rejected' && <><X size={18} aria-hidden /> {t('रद्द', 'Rejected')}</>}
              </p>

              {rep.length > 0 && (
                <div role="alert" className="space-y-2 rounded-md border border-ink/30 p-3">
                  <p className="font-semibold">{t(`${rep.length} रिपोर्ट खुली हैं`, `${rep.length} open report(s)`)}</p>
                  {rep.map((r) => (
                    <div key={r.id} className="flex items-center justify-between gap-3 text-sm">
                      <span>{t(reasons[r.reason]?.[0] ?? r.reason, reasons[r.reason]?.[1] ?? r.reason)}{r.note && `: ${r.note}`}</span>
                      <button disabled={busy} onClick={() => markReviewed(r.id)} className="min-h-12 underline">
                        {t('देख ली', 'Mark reviewed')}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <button disabled={busy || v.status === 'approved'} onClick={() => setStatus(v.id, 'approved')} className={btn}>
                  <Check size={18} aria-hidden /> {t('मंज़ूर करें', 'Approve')}
                </button>
                <button disabled={busy || v.status === 'rejected'} onClick={() => setStatus(v.id, 'rejected')} className={btn}>
                  <X size={18} aria-hidden /> {t('रद्द करें', 'Reject')}
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}