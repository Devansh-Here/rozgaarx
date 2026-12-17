import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { useLang } from '../i18n'

const input = 'mt-1 min-h-12 w-full rounded-md border border-ink/30 bg-white px-3 text-lg'

export default function Auth() {
  const { t } = useLang()
  const [isNew, setIsNew] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<[string, string] | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMessage(null)
    const { data, error } = isNew
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) {
      setMessage(['नहीं हो पाया। ईमेल और पासवर्ड जाँचें।', 'That did not work. Check your email and password.'])
    } else if (!data.session) {
      setMessage(['अपना ईमेल जाँचें।', 'Check your email.'])
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <h1 className="text-2xl font-bold">
        {isNew ? t('नया खाता बनाएँ', 'Create account') : t('लॉगिन करें', 'Log in')}
      </h1>
      <label className="block font-semibold">
        {t('ईमेल', 'Email')}
        <input type="email" required autoComplete="email" value={email}
          onChange={(e) => setEmail(e.target.value)} className={input} />
      </label>
      <label className="block font-semibold">
        {t('पासवर्ड (कम से कम 8 अक्षर)', 'Password (at least 8 characters)')}
        <input type="password" required minLength={8}
          autoComplete={isNew ? 'new-password' : 'current-password'} value={password}
          onChange={(e) => setPassword(e.target.value)} className={input} />
      </label>
      {message && <p role="alert">{t(...message)}</p>}
      <button disabled={busy} className="min-h-12 w-full rounded-md bg-leaf font-semibold text-white disabled:opacity-60">
        {busy ? t('रुकिए...', 'Please wait...') : isNew ? t('खाता बनाएँ', 'Create account') : t('लॉगिन करें', 'Log in')}
      </button>
      <button type="button" onClick={() => { setIsNew(!isNew); setMessage(null) }} className="min-h-11 w-full underline">
        {isNew ? t('खाता पहले से है? लॉगिन करें', 'Have an account? Log in') : t('नया खाता बनाएँ', 'Create account')}
      </button>
    </form>
  )
}