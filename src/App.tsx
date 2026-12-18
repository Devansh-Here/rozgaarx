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
  HandHelping, LogOut, ShieldCheck, UserRound,
} from 'lucide-react'

const navCls = ({ isActive }: { isActive: boolean }) =>
  `inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold transition ${
    isActive ? 'bg-white text-brand-700' : 'text-white hover:bg-white/15'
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

  return (
    <>
      <header className="bg-linear-to-r from-brand-700 to-brand-600 text-white shadow-md">
        <div className="mx-auto flex max-w-xl items-center gap-2 px-4 py-3">
          <Link to="/" className="mr-auto" aria-label="RozgaarX"><Logo /></Link>
          <LanguageSwitcher />
        </div>
        {session && role && (
          <nav className="mx-auto flex max-w-xl flex-wrap gap-2 px-4 pb-3">
            {role === 'candidate' && (
              <>
                <NavLink to="/profile" className={navCls}><UserRound size={18} aria-hidden />{t('प्रोफ़ाइल', 'Profile')}</NavLink>
                <NavLink to="/assessment" className={navCls}><ClipboardCheck size={18} aria-hidden />{t('टेस्ट', 'Test')}</NavLink>
                <NavLink to="/careers" className={navCls}><Compass size={18} aria-hidden />{t('करियर', 'Careers')}</NavLink>
                <NavLink to="/passport" className={navCls}><BadgeCheck size={18} aria-hidden />{t('पासपोर्ट', 'Passport')}</NavLink>
                <NavLink to="/jobs" className={navCls}><Briefcase size={18} aria-hidden />{t('नौकरियाँ', 'Jobs')}</NavLink>
              </>
            )}
            {role === 'operator' && (
              <NavLink to="/assisted" className={navCls}><HandHelping size={18} aria-hidden />{t('सहायता पंजीकरण', 'Assisted')}</NavLink>
            )}
            {role === 'employer' && (
              <NavLink to="/employer" className={navCls}><Building2 size={18} aria-hidden />{t('नियोक्ता', 'Employer')}</NavLink>
            )}
            {role === 'admin' && (
              <NavLink to="/admin" className={navCls}><ShieldCheck size={18} aria-hidden />{t('एडमिन', 'Admin')}</NavLink>
            )}
            <button onClick={logout}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-white hover:bg-white/15">
              <LogOut size={18} aria-hidden />{t('लॉगआउट', 'Log out')}
            </button>
          </nav>
        )}
      </header>
      <main className="mx-auto max-w-xl px-4 py-6">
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