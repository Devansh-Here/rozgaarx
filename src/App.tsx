import { useEffect, useState, type ReactNode } from 'react'
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { LangProvider, useLang } from './i18n'
import { supabase } from './lib/supabase'
import { isOnboarded } from './lib/onboarding'
import { resolveRole, type Role } from './lib/role'
import LanguageSwitcher from './components/LanguageSwitcher'
import Welcome from './pages/onboarding/Welcome'
import LanguageSelect from './pages/onboarding/LanguageSelect'
import ModeSelect from './pages/onboarding/ModeSelect'
import Home from './pages/Home'
import Auth from './pages/Auth'
import Profile from './pages/Profile'
import Assessment from './pages/Assessment'
import Careers from './pages/Careers'
import Jobs from './pages/Jobs'
import Admin from './pages/Admin'
import Passport from './pages/Passport'
import AssistedRegister from './pages/AssistedRegister'
import RoleDetail from './pages/RoleDetail'
import Employer from './pages/Employer'
import Logo from './components/Logo'
import {
  BadgeCheck, Briefcase, Building2, ClipboardCheck, Compass,
  HandHelping, LogOut, ShieldCheck, UserRound, type LucideIcon,
} from 'lucide-react'

type Tab = { to: string; Icon: LucideIcon; hi: string; en: string }

const tabsFor: Record<Role, Tab[]> = {
  candidate: [
    { to: '/profile', Icon: UserRound, hi: 'प्रोफ़ाइल', en: 'Profile' },
    { to: '/assessment', Icon: ClipboardCheck, hi: 'टेस्ट', en: 'Test' },
    { to: '/careers', Icon: Compass, hi: 'करियर', en: 'Careers' },
    { to: '/passport', Icon: BadgeCheck, hi: 'पासपोर्ट', en: 'Passport' },
    { to: '/jobs', Icon: Briefcase, hi: 'नौकरियाँ', en: 'Jobs' },
  ],
  operator: [{ to: '/assisted', Icon: HandHelping, hi: 'सहायता पंजीकरण', en: 'Assisted' }],
  employer: [{ to: '/employer', Icon: Building2, hi: 'नियोक्ता', en: 'Employer' }],
  admin: [{ to: '/admin', Icon: ShieldCheck, hi: 'एडमिन', en: 'Admin' }],
}

const navCls = ({ isActive }: { isActive: boolean }) =>
  `inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold transition ${
    isActive ? 'bg-white text-brand-700' : 'text-white hover:bg-white/15'
  }`

const barCls = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 text-[11px] font-semibold transition ${
    isActive ? 'bg-brand-50 text-brand-700' : 'text-ink/60'
  }`

function Shell() {
  const { t } = useLang()
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [role, setRole] = useState<Role | null>(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  // Auth.tsx fires 'rx-role' after login so the nav refreshes
  useEffect(() => {
    const bump = () => setTick((n) => n + 1)
    window.addEventListener('rx-role', bump)
    return () => window.removeEventListener('rx-role', bump)
  }, [])

  // Role is always verified server-side (resolveRole -> hasRole)
  useEffect(() => {
    if (!session) { setRole(null); return }
    let alive = true
    resolveRole(session.user.id).then((r) => { if (alive) setRole(r) })
    return () => { alive = false }
  }, [session, tick])

  const loading = <p>{t('लोड हो रहा है...', 'Loading...')}</p>
  const guard = (page: ReactNode) =>
    session === undefined ? loading : session ? page : <Navigate to="/login" replace />

  const logout = () => {
    sessionStorage.removeItem('rx_role')
    supabase.auth.signOut()
  }

  const tabs = session && role ? tabsFor[role] : []
  const showBar = tabs.length > 1

  return (
    <>
      <header className="bg-linear-to-r from-brand-700 to-brand-600 text-white shadow-md">
        <div className="mx-auto flex max-w-xl items-center gap-2 px-4 py-3">
          <Link to="/" className="mr-auto" aria-label="RozgaarX"><Logo /></Link>
          <LanguageSwitcher />
          {session && (
            <button
              onClick={logout}
              aria-label={t('लॉगआउट', 'Log out')}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full hover:bg-white/15 md:hidden"
            >
              <LogOut size={20} aria-hidden />
            </button>
          )}
        </div>

        {tabs.length > 0 && (
          <nav className="mx-auto hidden max-w-xl flex-wrap gap-2 px-4 pb-3 md:flex">
            {tabs.map(({ to, Icon, hi, en }) => (
              <NavLink key={to} to={to} className={navCls}>
                <Icon size={18} aria-hidden />{t(hi, en)}
              </NavLink>
            ))}
            <button
              onClick={logout}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-white hover:bg-white/15"
            >
              <LogOut size={18} aria-hidden />{t('लॉगआउट', 'Log out')}
            </button>
          </nav>
        )}
      </header>

      <main className={`mx-auto max-w-xl px-4 pt-6 ${showBar ? 'pb-28 md:pb-6' : 'pb-6'}`}>
        <Routes>
          <Route path="/" element={isOnboarded() ? <Home /> : <Navigate to="/welcome" replace />} />
          <Route path="/login" element={session === undefined ? loading : <Auth />} />
          <Route path="/profile" element={guard(<Profile key={session?.user.id} />)} />
          <Route path="/assessment" element={guard(<Assessment key={session?.user.id} />)} />
          <Route path="/careers" element={guard(<Careers key={session?.user.id} />)} />
          <Route path="/careers/:role" element={guard(<RoleDetail key={session?.user.id} />)} />
          <Route path="/passport" element={guard(<Passport key={session?.user.id} />)} />
          <Route path="/jobs" element={guard(<Jobs key={session?.user.id} />)} />
          <Route path="/assisted" element={guard(<AssistedRegister key={session?.user.id} />)} />
          <Route path="/admin" element={guard(<Admin key={session?.user.id} />)} />
          <Route path="/employer" element={guard(<Employer key={session?.user.id} />)} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {showBar && (
        <nav
          aria-label="RozgaarX"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
        >
          <div className="pointer-events-auto mx-auto flex max-w-md items-center gap-1 rounded-full border border-ink/10 bg-white/95 p-1.5 shadow-xl backdrop-blur">
            {tabs.map(({ to, Icon, hi, en }) => (
              <NavLink key={to} to={to} className={barCls}>
                {({ isActive }) => (
                  <>
                    <Icon size={22} strokeWidth={isActive ? 2.5 : 2} aria-hidden />
                    <span className="w-full truncate text-center">{t(hi, en)}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </>
  )
}

export default function App() {
  return (
    <LangProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/language" element={<LanguageSelect />} />
          <Route path="/mode" element={<ModeSelect />} />
          <Route path="*" element={<Shell />} />
        </Routes>
      </BrowserRouter>
    </LangProvider>
  )
}