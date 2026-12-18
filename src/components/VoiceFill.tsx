import { useEffect, useRef, useState } from 'react'
import { Ear, Mic, Sparkles } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useLang } from '../i18n'
import { canListen, dictate } from '../lib/speech'

export type Parsed = {
  district: string | null
  education: string | null
  experience: string | null
  interest: string | null
  availability: string | null
}

const big =
  'inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl px-4 text-lg font-semibold disabled:opacity-50'

export default function VoiceFill({ onResult }: { onResult: (p: Parsed) => void }) {
  const { t, code } = useLang()
  const [text, setText] = useState('')
  const [listening, setListening] = useState(false)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const stopRef = useRef<(() => void) | null>(null)
  const prefix = useRef('')

  useEffect(() => () => stopRef.current?.(), [])

  function toggle() {
    if (listening) { stopRef.current?.(); return }
    setNote(null)
    prefix.current = text.trim() ? text.trim() + ' ' : ''
    setListening(true)
    stopRef.current = dictate(
      code,
      (full, interim) => setText(prefix.current + full + (interim ? ' ' + interim : '')),
      (err) => {
        setListening(false)
        if (err === 'not-allowed' || err === 'service-not-allowed') {
          setNote(t('माइक की अनुमति नहीं मिली। माइक चालू करें, या नीचे टाइप करें।', 'Microphone permission denied. Allow the mic, or type below.'))
        } else if (err === 'network') {
          setNote(t('आवाज़ सेवा तक नहीं पहुँच पाए। इंटरनेट जाँचें, Chrome इस्तेमाल करें, या नीचे टाइप करें।', 'Could not reach the speech service. Check internet, use Chrome, or type below.'))
        } else if (err) {
          setNote(t('यहाँ आवाज़ की सुविधा नहीं है। नीचे टाइप करें।', 'Voice is not supported here. Type below instead.'))
        }
      },
    )
  }

  async function analyze() {
    setBusy(true)
    setNote(null)
    const { data, error } = await supabase.functions.invoke('parse-profile', {
      body: { text: text.trim(), code },
    })
    setBusy(false)
    if (error) {
      const status = (error as { context?: Response }).context?.status
      return setNote(
        status === 429
          ? t('आज की AI सीमा पूरी हो गई। हाथ से भरें।', 'Daily AI limit reached. Please fill manually.')
          : t('समझ नहीं पाए। फिर कोशिश करें या हाथ से भरें।', 'Could not read that. Try again or fill manually.'),
      )
    }
    const p = data as Parsed
    if (!p || !Object.values(p).some(Boolean)) {
      return setNote(t('कुछ नहीं मिला। थोड़ा और बोलें, या हाथ से भरें।', 'Nothing found. Say a little more, or fill manually.'))
    }
    onResult(p)
    setNote(t('फ़ॉर्म भर गया। हर जानकारी जाँचें, फिर "आगे" दबाएँ।', 'Form filled. Check every field, then press Next.'))
  }

  return (
    <section className="space-y-3 rounded-2xl border border-brand-600/30 bg-brand-50 p-4">
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <Mic size={22} aria-hidden /> {t('बोलकर भरें', 'Fill by voice')}
      </h2>
      <p className="text-sm text-ink/70">
        {t(
          'अपने बारे में बताएँ: ज़िला, पढ़ाई, पहले का काम, रुचि और समय। फ़ोन नंबर, आधार या बैंक की जानकारी न बोलें।',
          'Tell us about yourself: district, education, past work, interests and availability. Do not say phone, Aadhaar or bank details.',
        )}
      </p>

      {canListen() ? (
        <button type="button" onClick={toggle} disabled={busy} className={`${big} bg-leaf text-white`}>
          {listening ? <Ear size={22} aria-hidden /> : <Mic size={22} aria-hidden />}
          {listening ? t('रोकें', 'Stop') : t('बोलना शुरू करें', 'Start speaking')}
          {listening && <span className="text-sm font-normal">· {t('सुन रहा हूँ…', 'Listening…')}</span>}
        </button>
      ) : (
        <p className="text-sm">{t('यहाँ आवाज़ की सुविधा नहीं है। नीचे टाइप करें।', 'Voice is not supported here. Type below instead.')}</p>
      )}

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={1500}
        rows={4}
        aria-label={t('बोलकर भरें', 'Fill by voice')}
        placeholder={t('आपकी बात यहाँ दिखेगी। आप टाइप या बदलाव भी कर सकते हैं।', 'Your words appear here. You can also type or edit.')}
        className="min-h-28 w-full rounded-md border border-ink/30 bg-white p-3 text-lg"
      />

      <button
        type="button"
        onClick={analyze}
        disabled={listening || busy || text.trim().length < 3}
        className={`${big} border border-leaf bg-white text-leaf`}
      >
        <Sparkles size={22} aria-hidden />
        {busy ? t('पढ़ रहा हूँ…', 'Reading…') : t('फ़ॉर्म भरें', 'Fill the form')}
      </button>

      {note && <p role="status" className="text-sm font-semibold">{note}</p>}
      <p className="text-xs text-ink/50">
        {t(
          'आपकी आवाज़ Chrome की आवाज़ सेवा को और टेक्स्ट AI को जाता है। सेव करें दबाने तक कुछ सेव नहीं होता।',
          'Your voice goes to the Chrome speech service and the text to an AI. Nothing is saved until you press Save.',
        )}
      </p>
    </section>
  )
}