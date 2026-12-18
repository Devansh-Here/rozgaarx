import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useLang } from '../i18n'

type Emp = { id: string; name: string; district: string; contact: string }

export default function EmployerReview() {
  const { t } = useLang()
  const [rows, setRows] = useState<Emp[]>([])
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('employers')
      .select('id, name, district, contact').eq('review_status', 'pending')
    if (error) return setFailed(true)
    setRows(data as Emp[])
  }, [])

  useEffect(() => { load() }, [load])

  async function setStatus(id: string, review_status: 'approved' | 'rejected') {
    setFailed(false)
    const { error } = await supabase.from('employers').update({ review_status }).eq('id', id)
    if (error) return setFailed(true)
    await load()
  }

  if (!failed && rows.length === 0) return null

  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold">{t('नए नियोक्ता', 'New employers')}</h2>
      {failed && <p role="alert">{t('नहीं हो पाया।', 'That did not work.')}</p>}
      {rows.map((e) => (
        <div key={e.id} className="space-y-2 rounded-card border border-ink/15 bg-white p-4 shadow-card">
          <p className="font-bold">{e.name}</p>
          <p className="text-sm">{e.district}, {e.contact}</p>
          <div className="flex gap-3">
            <button onClick={() => setStatus(e.id, 'approved')} className="min-h-12 rounded-md bg-leaf px-5 font-semibold text-white">
              {t('मंज़ूर करें', 'Approve')}
            </button>
            <button onClick={() => setStatus(e.id, 'rejected')} className="min-h-12 rounded-md border border-ink/30 px-5 font-semibold">
              {t('रद्द करें', 'Reject')}
            </button>
          </div>
        </div>
      ))}
    </section>
  )
}