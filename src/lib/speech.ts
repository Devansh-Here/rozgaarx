/* eslint-disable @typescript-eslint/no-explicit-any */
type L = 'hi' | 'en'

const w = window as any
const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition

export const canSpeak = () => 'speechSynthesis' in window
export const canListen = () => !!Ctor
export const tag = (l: L) => (l === 'hi' ? 'hi-IN' : 'en-IN')

function findVoice(l: L) {
  const voices = window.speechSynthesis.getVoices()
  return (
    voices.find((v) => v.lang.replace('_', '-') === tag(l)) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(l))
  )
}
export const hasVoice = (l: L) => canSpeak() && !!findVoice(l)

export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel()
}

export function speak(text: string, l: L, onEnd?: () => void) {
  if (!canSpeak()) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = tag(l)
  const v = findVoice(l)
  if (v) u.voice = v
  u.rate = 0.9
  u.onend = () => onEnd?.()
  u.onerror = () => onEnd?.()
  window.speechSynthesis.speak(u)
}

/** Mic stays open (continuous) until onText returns true, stop() is called, or maxMs passes.
 *  onText is called only for final phrases; return true when the answer was accepted.
 *  onEnd is called exactly once. */
export function listen(
  l: L,
  onText: (alts: string[]) => boolean,
  onEnd: (err?: string) => void,
  maxMs = 20000,
) {
  let stopped = false
  let finished = false
  let cur: any = null
  const startedAt = Date.now()

  const finish = (err?: string) => {
    if (finished) return
    finished = true
    clearTimeout(timer)
    onEnd(err)
  }
  const stop = () => {
    stopped = true
    try { cur?.stop() } catch { /* already stopped */ }
  }
  const timer = setTimeout(stop, maxMs)

  const begin = () => {
    const r = new Ctor()
    cur = r
    r.lang = tag(l)
    r.continuous = true
    r.interimResults = false
    r.maxAlternatives = 3

    const t0 = Date.now()
    const log = (n: string, extra?: unknown) => console.log(`[mic ${Date.now() - t0}ms]`, n, extra ?? '')
    r.onstart = () => log('start')
    r.onaudiostart = () => log('audiostart')
    r.onspeechstart = () => log('speechstart')
    r.onspeechend = () => log('speechend')

    r.onresult = (e: any) => {
      log('result')
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (!e.results[i].isFinal) continue
        const alts = Array.from(e.results[i] as ArrayLike<any>).map((a: any) => a.transcript)
        if (onText(alts)) { stop(); return }
      }
    }
    r.onerror = (e: any) => {
      console.log('[mic] error', e.error)
      if (e.error === 'no-speech' || e.error === 'aborted') return
      stopped = true
      finish(e.error)
    }
    r.onend = () => {
      console.log('[mic] end', { stopped, elapsed: Date.now() - startedAt })
      if (stopped || Date.now() - startedAt > maxMs) return finish()
      try { begin() } catch { finish() }
    }
    r.start()
  }

  begin()
  return stop
}

const NUMS: string[][] = [
  ['1', 'one', 'won', 'ek', 'aik', 'एक', 'वन', 'first', 'pehla', 'pahla', 'पहला', 'पहली', 'पहले'],
  ['2', 'two', 'too', 'do', 'दो', 'टू', 'second', 'doosra', 'dusra', 'दूसरा', 'दूसरी', 'दूसरे'],
  ['3', 'three', 'tree', 'teen', 'तीन', 'थ्री', 'third', 'teesra', 'तीसरा', 'तीसरी', 'तीसरे'],
  ['4', 'four', 'char', 'chaar', 'चार', 'फोर', 'fourth', 'chautha', 'चौथा', 'चौथी', 'चौथे'],
]
const tokens = (s: string) => s.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []

/** Returns the option index, or -1 if unclear/ambiguous. */
export function matchOption(alts: string[], options: string[]): number {
  for (const alt of alts) {
    const said = new Set(tokens(alt))
    // 1) option text: at least 60% of its words said, and a clear single winner
    const scores = options.map((o) => {
      const ot = tokens(o).filter((x) => x.length > 2)
      return ot.length ? ot.filter((x) => said.has(x)).length / ot.length : 0
    })
    const best = Math.max(...scores)
    if (best >= 0.6 && scores.filter((s) => s === best).length === 1) return scores.indexOf(best)
    // 2) number words
    const hits = NUMS.map((ws, i) => (i < options.length && ws.some((x) => said.has(x)) ? i : -1)).filter((i) => i >= 0)
    if (hits.length === 1) return hits[0]
  }
  return -1
}

const SR_TAG: Record<string, string> = {
  hi: 'hi-IN', en: 'en-IN', mr: 'mr-IN', gu: 'gu-IN',
  pa: 'pa-guru-IN', bn: 'bn-IN', ta: 'ta-IN', te: 'te-IN',
}
export const srTag = (code: string) => SR_TAG[code] ?? 'en-IN'

/** Long free speech for the profile. onText gets (finalText, interimText) live.
 *  Restarts itself after silence until stop() or maxMs. onEnd is called once. */
export function dictate(
  code: string,
  onText: (full: string, interim: string) => void,
  onEnd: (err?: string) => void,
  maxMs = 90000,
) {
  let stopped = false
  let finished = false
  let cur: any = null
  let base = ''
  const startedAt = Date.now()

  const finish = (err?: string) => {
    if (finished) return
    finished = true
    clearTimeout(timer)
    onEnd(err)
  }
  const stop = () => {
    stopped = true
    try { cur?.stop() } catch { /* already stopped */ }
  }
  const timer = setTimeout(stop, maxMs)

  const begin = () => {
    const r = new Ctor()
    cur = r
    r.lang = srTag(code)
    r.continuous = true
    r.interimResults = true
    let inst = ''

    r.onresult = (e: any) => {
      let fin = ''
      let interim = ''
      for (let i = 0; i < e.results.length; i++) {
        const tr = e.results[i][0].transcript
        if (e.results[i].isFinal) fin += tr + ' '
        else interim += tr
      }
      inst = fin
      onText((base + fin).trim(), interim)
    }
    r.onerror = (e: any) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return
      stopped = true
      finish(e.error)
    }
    r.onend = () => {
      base += inst
      if (stopped || Date.now() - startedAt > maxMs) return finish()
      try { begin() } catch { finish() }
    }
    r.start()
  }

  begin()
  return stop
}