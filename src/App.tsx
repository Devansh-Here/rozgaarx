import { useEffect, useState, type ReactNode } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { LangProvider, useLang } from './i18n'
import { supabase } from './lib/supabase'
import Home from './pages/Home'
import Auth from './pages/Auth'
import Profile from './pages/Profile'
import Assessment from './pages/Assessment'

function Shell() {
  const { lang, toggle, t } = useLang()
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
              <button onClick={() => supabase.auth.signOut()} className="min-h-11 underline">
                {t('लॉगआउट', 'Log out')}
              </button>
            </>
          )}
          <button onClick={toggle} className="min-h-11 rounded-md border border-white/40 px-4">
            {lang === 'hi' ? 'English' : 'हिंदी'}
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-xl px-4 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={
            session === undefined ? loading : session ? <Navigate to="/profile" replace /> : <Auth />
          } />
          <Route path="/profile" element={guard(<Profile key={session?.user.id} />)} />
          <Route path="/assessment" element={guard(<Assessment key={session?.user.id} />)} />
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
        <Shell />
      </BrowserRouter>
    </LangProvider>
  )
}