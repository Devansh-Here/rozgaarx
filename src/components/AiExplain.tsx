import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useLang } from '../i18n'

type Out = { summary: string; steps: string[]; lang: string }

export default function AiExplain() {
  const { t } = useLang()
  const { role } = useParams()
  const lang = t('hi', 'en')
  const [out, setOut] = useState<Out | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<number | null>(null)

  async function ask() {
    setBusy(true); setErr(null)
    const { data, error } = await supabase.functions.invoke('explain', { body: { role, lang } })
    if (error) setErr(error.context?.status ?? 0)
    else setOut({ ...data, lang })
    setBusy(false)
  }

  return (
    <section className="space-y-3 rounded-card border border-ink/15 bg-white p-4 shadow-card">
      {out?.lang === lang ? (
        <>
          <p>{out.summary}</p>
          <ul className="list-disc space-y-1 pl-5">
            {out.steps.map((s) => <li key={s}>{s}</li>)}
          </ul>
          <p className="text-xs">{t('AI की सलाह है, गलत हो सकती है। यह सर्टिफ़िकेट या नौकरी का वादा नहीं है।',
            'AI-generated advice that can be wrong. It is not a certificate or a job promise.')}</p>
        </>
      ) : (
        <button onClick={ask} disabled={busy} className="min-h-12 w-full rounded-md bg-leaf px-6 font-semibold text-white disabled:opacity-50">
          {busy ? t('रुकिए…', 'Please wait…') : t('AI से समझें', 'Explain with AI')}
        </button>
      )}
      {err !== null && (
        <p role="alert" className="text-sm text-red-700">
          {err === 429 ? t('आज की सीमा पूरी हो गई। कल कोशिश करें।', "Today's limit is used up. Try again tomorrow.")
            : err === 400 ? t('पहले इस काम का टेस्ट दें।', 'Take the test for this role first.')
            : t('AI से जवाब नहीं आया। फिर कोशिश करें।', 'The AI did not answer. Try again.')}
        </p>
      )}
    </section>
  )
}