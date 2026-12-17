import { useState } from 'react'
import { Flag } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useLang } from '../i18n'

const reasons: [string, string, string][] = [
  ['asked_money', 'पैसे माँगे गए', 'Asked for money'],
  ['fake', 'नकली लगती है', 'Looks fake'],
  ['misleading', 'भ्रामक जानकारी', 'Misleading details'],
  ['other', 'कुछ और', 'Other'],
]

export default function ReportListing({ vacancyId }: { vacancyId: string }) {
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [note, setNote] = useState('')
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'dup' | 'error'>('idle')

  async function send() {
    setState('busy')
    const { error } = await supabase
      .from('reports')
      .insert({ vacancy_id: vacancyId, reason, note: note.trim() })
    if (!error) return setState('done')
    setState(error.code === '23505' ? 'dup' : 'error')
  }

  if (state === 'done' || state === 'dup')
    return (
      <p role="status" className="text-sm font-semibold">
        {state === 'done'
          ? t('रिपोर्ट भेज दी गई। हम जाँच करेंगे।', 'Report sent. We will review it.')
          : t('आप इसे पहले ही रिपोर्ट कर चुके हैं।', 'You have already reported this.')}
      </p>
    )

  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="inline-flex min-h-12 items-center gap-2 underline">
        <Flag size={18} aria-hidden /> {t('इस नौकरी की रिपोर्ट करें', 'Report this listing')}
      </button>
    )

  return (
    <div className="space-y-3 rounded-md border border-ink/30 p-3">
      <label className="block font-semibold" htmlFor={`reason-${vacancyId}`}>
        {t('क्या दिक्कत है?', 'What is wrong?')}
      </label>
      <select id={`reason-${vacancyId}`} value={reason} onChange={(e) => setReason(e.target.value)}
        className="min-h-12 w-full rounded-md border border-ink/30 bg-white px-3">
        <option value="">{t('चुनें', 'Choose')}</option>
        {reasons.map(([v, hi, en]) => <option key={v} value={v}>{t(hi, en)}</option>)}
      </select>
      <input value={note} maxLength={200} onChange={(e) => setNote(e.target.value)}
        placeholder={t('और जानकारी (ज़रूरी नहीं)', 'More details (optional)')}
        className="min-h-12 w-full rounded-md border border-ink/30 px-3" />
      {state === 'error' && (
        <p role="alert">{t('नहीं हो पाया। फिर कोशिश करें।', 'That did not work. Try again.')}</p>
      )}
      <div className="flex gap-3">
        <button onClick={send} disabled={!reason || state === 'busy'}
          className="min-h-12 rounded-md bg-leaf px-6 font-semibold text-white disabled:opacity-50">
          {t('भेजें', 'Send')}
        </button>
        <button onClick={() => setOpen(false)} className="min-h-12 px-4 underline">{t('रद्द', 'Cancel')}</button>
      </div>
    </div>
  )
}