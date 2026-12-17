import { useEffect, useState, type ReactNode } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { LangProvider, useLang } from './i18n'
import { supabase } from './lib/supabase'
import { isOnboarded } from './lib/onboarding'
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
import RoleDetail from './pages/RoleDetail'

function Shell() {
  const { t } = useLang()
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const loading = <p>{t('लोड हो रहा है...', 'Loading...')}</p>
  const guard = (page: ReactNode) =>
    session === undefined ? loading : session ? page : <Navigate to="/login" replace />

  return (
    <>
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-xl flex-wrap items-center gap-3 px-4 py-3">
          <Link to="/" className="mr-auto text-xl font-bold">RozgaarX</Link>
          {session && (
            <>
              <Link to="/profile" className="underline">{t('प्रोफ़ाइल', 'Profile')}</Link>
              <Link to="/assessment" className="underline">{t('टेस्ट', 'Test')}</Link>
              
              <Link to="/careers" className="underline">{t('करियर', 'Careers')}</Link>
              <button onClick={() => supabase.auth.signOut()} className="min-h-11 underline">
                {t('लॉगआउट', 'Log out')}
              </button>
            </>
          )}
          <LanguageSwitcher />
        </div>
      </header>
      <main className="mx-auto max-w-xl px-4 py-6">
        <Routes>
          <Route path="/" element={isOnboarded() ? <Home /> : <Navigate to="/welcome" replace />} />
          <Route path="/login" element={
            session === undefined ? loading : session ? <Navigate to="/profile" replace /> : <Auth />
          } />
          <Route path="/profile" element={guard(<Profile key={session?.user.id} />)} />
          <Route path="/assessment" element={guard(<Assessment key={session?.user.id} />)} />
          <Route path="/careers" element={guard(<Careers key={session?.user.id} />)} />
          <Route path="/careers/:role" element={guard(<RoleDetail key={session?.user.id} />)} />
          <Route path="/jobs" element={guard(<Jobs key={session?.user.id} />)} />
          <Route path="/admin" element={guard(<Admin key={session?.user.id} />)} />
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