import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, Eye, EyeOff, HandHelping, Lock, Mail, ShieldCheck, UserRound, TriangleAlert, Info } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useLang } from '../i18n'
import { getMode } from '../lib/onboarding'
import { hasRole, homePath, resolveRole, setActiveRole, type Role } from '../lib/role'
import { LogoMark } from '../components/logo'

const TABS: { role: Role; hi: string; en: string; icon: typeof UserRound; hiHint: string; enHint: string }[] = [
  { role: 'candidate', hi: 'उम्मीदवार', en: 'Candidate', icon: UserRound,
    hiHint: 'अपनी स्किल जानें, करियर चुनें और नौकरी पाएँ।',
    enHint: 'Discover your skills, pick a career and find jobs.' },
  { role: 'operator', hi: 'सहायक', en: 'Helper', icon: HandHelping,
    hiHint: 'अधिकृत सहायक उम्मीदवार का पंजीकरण उनकी सहमति से करते हैं।',
    enHint: 'Authorised helpers register candidates, with their consent.' },
  { role: 'employer', hi: 'नियोक्ता', en: 'Employer', icon: Building2,
    hiHint: 'जाँचे हुए पद डालें और सही उम्मीदवार देखें।',
    enHint: 'Post reviewed vacancies and see suitable candidates.' },
  { role: 'admin', hi: 'एडमिन', en: 'Admin', icon: ShieldCheck,
    hiHint: 'नियोक्ताओं और पदों की समीक्षा करें।',
    enHint: 'Review employers and vacancies.' },
]

type Msg = { hi: string; en: string; kind: 'error' | 'info' }

const field =
  'w-full min-h-12 rounded-xl border border-ink/20 bg-white pl-11 pr-3 text-base outline-none transition ' +
  'placeholder:text-ink/40 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15'

export default function Auth() {
  const { t } = useLang()
  const nav = useNavigate()
  const [role, setRole] = useState<Role>(getMode() === 'assisted' ? 'operator' : 'candidate')
  const [isNew, setIsNew] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<Msg | null>(null)

  const canSignUp = role === 'candidate' || role === 'employer'
  const signingUp = isNew && canSignUp
  const current = TABS.find((x) => x.role === role)!

  // Already logged in (refresh / revisit /login): go to the verified home
  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) return
      nav(homePath(await resolveRole(data.session.user.id)), { replace: true })
    })
  }, [nav])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    const { data, error } = signingUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setBusy(false)
      setMsg({ hi: 'नहीं हो पाया। ईमेल और पासवर्ड जाँचें।', en: 'That did not work. Check your email and password.', kind: 'error' })
      return
    }
    if (!data.session) {
      setBusy(false)
      setMsg({ hi: 'अपना ईमेल जाँचें, पुष्टि का लिंक भेजा गया है।', en: 'Check your email for a confirmation link.', kind: 'info' })
      return
    }
    // New employer has no employers row yet; /employer shows the register form.
    const skipCheck = signingUp && role === 'employer'
    if (!skipCheck && !(await hasRole(role, data.session.user.id))) {
      await supabase.auth.signOut()
      sessionStorage.removeItem('rx_role')
      setBusy(false)
      setMsg({
        hi: 'इस खाते के पास इस भूमिका की अनुमति नहीं है। सही टैब चुनें।',
        en: 'This account does not have access for this role. Choose the correct tab.',
        kind: 'error',
      })
      return
    }
    setActiveRole(role)
    nav(homePath(role), { replace: true })
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="mx-auto mb-4 grid size-16 place-items-center rounded-2xl bg-linear-to-br from-brand-600 to-brand-700 shadow-lg">
          <LogoMark size={44} />
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight">
          {signingUp ? t('RozgaarX में आपका स्वागत है', 'Welcome to RozgaarX') : t('वापस आपका स्वागत है', 'Welcome back')}
        </h1>
        <p className="mt-1 text-sm text-ink/60">
          {t('पहचानें. सीखें. नौकरी पाएँ।', 'Discover. Develop. Get Hired.')}
        </p>
      </div>

      <form onSubmit={submit} className="space-y-5 rounded-3xl border border-ink/10 bg-white p-5 shadow-card sm:p-6">
        {/* Role tabs */}
        <div role="tablist" aria-label={t('भूमिका चुनें', 'Choose role')} className="grid grid-cols-4 gap-1 rounded-2xl bg-ink/5 p-1">
          {TABS.map((x) => {
            const Icon = x.icon
            const active = role === x.role
            return (
              <button key={x.role} type="button" role="tab" aria-selected={active}
                onClick={() => { setRole(x.role); setMsg(null) }}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-xs font-semibold transition ${
                  active ? 'bg-brand-600 text-white shadow-md' : 'text-ink/60 hover:bg-white hover:text-ink'
                }`}>
                <Icon size={20} aria-hidden />
                {t(x.hi, x.en)}
              </button>
            )
          })}
        </div>
        <p className="-mt-1 text-center text-sm text-ink/60">{t(current.hiHint, current.enHint)}</p>

        {/* New / existing switch */}
        {canSignUp && (
          <div className="grid grid-cols-2 rounded-xl border border-ink/10 p-1 text-sm font-semibold">
            {[true, false].map((v) => (
              <button key={String(v)} type="button" onClick={() => { setIsNew(v); setMsg(null) }}
                className={`min-h-10 rounded-lg transition ${isNew === v ? 'bg-brand-100 text-brand-700' : 'text-ink/60'}`}>
                {v ? t('नया खाता', 'New account') : t('लॉगिन', 'Log in')}
              </button>
            ))}
          </div>
        )}
        {!canSignUp && (
          <p className="flex items-start gap-2 rounded-xl bg-saffron-100 p-3 text-sm text-ink/80">
            <Info size={18} className="mt-0.5 shrink-0 text-saffron-500" aria-hidden />
            {t('इस भूमिका का खाता एडमिन द्वारा स्वीकृत होता है।', 'Accounts for this role are approved by an admin.')}
          </p>
        )}

        {/* Fields */}
        <label className="block text-sm font-semibold">
          {t('ईमेल', 'Email')}
          <span className="relative mt-1.5 block">
            <Mail size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" aria-hidden />
            <input type="email" required autoComplete="email" inputMode="email" placeholder="name@example.com"
              value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
          </span>
        </label>
        <label className="block text-sm font-semibold">
          {t('पासवर्ड', 'Password')}
          <span className="relative mt-1.5 block">
            <Lock size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" aria-hidden />
            <input type={show ? 'text' : 'password'} required minLength={8} placeholder="••••••••"
              autoComplete={signingUp ? 'new-password' : 'current-password'}
              value={password} onChange={(e) => setPassword(e.target.value)} className={`${field} pr-12`} />
            <button type="button" onClick={() => setShow(!show)}
              aria-label={show ? t('पासवर्ड छुपाएँ', 'Hide password') : t('पासवर्ड दिखाएँ', 'Show password')}
              className="absolute right-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-lg text-ink/50 hover:text-ink">
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </span>
          {signingUp && (
            <span className="mt-1 block text-xs font-normal text-ink/50">
              {t('कम से कम 8 अक्षर', 'At least 8 characters')}
            </span>
          )}
        </label>

        {msg && (
          <p role="alert" className={`flex items-start gap-2 rounded-xl p-3 text-sm ${
            msg.kind === 'error' ? 'bg-red-50 text-red-700' : 'bg-brand-100 text-brand-700'
          }`}>
            {msg.kind === 'error' ? <TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden /> : <Info size={18} className="mt-0.5 shrink-0" aria-hidden />}
            {t(msg.hi, msg.en)}
          </p>
        )}

        <button disabled={busy}
          className="min-h-12 w-full rounded-xl bg-linear-to-r from-brand-600 to-brand-700 text-base font-bold text-white shadow-md transition active:scale-[0.99] disabled:opacity-60">
          {busy ? t('रुकिए...', 'Please wait...') : signingUp ? t('खाता बनाएँ', 'Create account') : t('लॉगिन करें', 'Log in')}
        </button>
      </form>

      <p className="text-center text-xs text-ink/50">
        {t('उम्मीदवारों से कभी कोई शुल्क नहीं लिया जाता।', 'Candidates are never charged any fee.')}
      </p>
    </div>
  )
}