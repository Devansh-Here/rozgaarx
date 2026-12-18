import { useEffect, useRef, useState } from 'react'
import { Ear, Mic, Square, Volume2 } from 'lucide-react'
import { useLang } from '../i18n'
import { canListen, canSpeak, hasVoice, listen, matchOption, speak, stopSpeaking } from '../lib/speech'

type Props = { lang: 'hi' | 'en'; prompt: string; options: string[]; onPick: (i: number) => void }
type State = 'idle' | 'reading' | 'listening'

const btn =
  'inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-brand-600/30 bg-brand-50 px-3 text-sm font-semibold text-brand-700 disabled:opacity-50'

export default function VoiceBar({ lang, prompt, options, onPick }: Props) {
  const { t } = useLang()
  const [state, setState] = useState<State>('idle')
  const [note, setNote] = useState<string | null>(null)
  const stopListen = useRef<(() => void) | null>(null)

  // Leaving the question (Next / Back) stops sound and mic
  useEffect(() => () => { stopSpeaking(); stopListen.current?.() }, [])

  if (!canSpeak() && !canListen()) {
    return (
      <p className="text-xs text-ink/50">
        {t('इस ब्राउज़र में आवाज़ की सुविधा नहीं है। Chrome इस्तेमाल करें।', 'Voice is not supported in this browser. Try Chrome.')}
      </p>
    )
  }

  function read() {
    if (state === 'reading') { stopSpeaking(); setState('idle'); return }
    stopListen.current?.()
    setNote(null)
    const text = prompt + '. ' + options.map((o, i) => `${i + 1}. ${o}.`).join(' ')
    setState('reading')
    speak(text, lang, () => setState('idle'))
  }

    function talk() {
    if (state === 'listening') { stopListen.current?.(); return }
    stopSpeaking()
    setNote(null)
    setState('listening')
    let done = false
    stopListen.current = listen(
      lang,
      (alts) => {
        const i = matchOption(alts, options)
        if (i >= 0) {
          done = true
          onPick(i)
          setNote(t(`विकल्प ${i + 1} चुना गया। ठीक हो तो "आगे" दबाएँ।`, `Option ${i + 1} selected. Press "Next" if correct.`))
          return true
        }
        setNote(t('समझ नहीं आया। फिर से 1, 2, 3 या विकल्प बोलें।', 'Did not catch that. Say 1, 2, 3 or the option again.'))
        return false
      },
      (err) => {
        setState('idle')
        if (err === 'not-allowed' || err === 'service-not-allowed') {
          setNote(t('माइक की अनुमति नहीं मिली। ब्राउज़र में माइक चालू करें, या दबाकर चुनें।', 'Microphone permission denied. Allow the mic, or tap an option.'))
        } else if (!done && err !== 'aborted') {
          setNote((n) => n ?? t('आवाज़ नहीं सुनाई दी। फिर कोशिश करें, या दबाकर चुनें।', 'No speech heard. Try again, or tap an option.'))
        }
      },
    )
  }
  return (
    <div className="space-y-2 rounded-2xl border border-ink/10 bg-white p-3">
      <div className="flex gap-2">
        {canSpeak() && (
          <button type="button" onClick={read} className={btn}>
            {state === 'reading' ? <Square size={18} aria-hidden /> : <Volume2 size={18} aria-hidden />}
            {state === 'reading' ? t('रोकें', 'Stop') : t('सवाल सुनें', 'Listen')}
          </button>
        )}
        {canListen() && (
          <button type="button" onClick={talk} className={btn}>
            {state === 'listening' ? <Ear size={18} aria-hidden /> : <Mic size={18} aria-hidden />}
            {state === 'listening' ? t('सुन रहा हूँ…', 'Listening…') : t('बोलकर जवाब दें', 'Answer by voice')}
          </button>
        )}
      </div>
      {canSpeak() && !hasVoice(lang) && (
        <p className="text-xs text-ink/50">
          {t('इस फ़ोन में हिंदी आवाज़ इंस्टॉल नहीं है; आवाज़ अलग सुनाई दे सकती है।', 'This device may not have a voice for this language.')}
        </p>
      )}
      <p className="sr-only" aria-live="polite">{note}</p>
      {note && <p className="text-sm text-ink/70">{note}</p>}
    </div>
  )
}