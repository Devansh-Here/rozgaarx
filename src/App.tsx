import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { LangProvider, useLang } from './i18n'
import { supabase } from './lib/supabase'
import Home from './pages/Home'
import Auth from './pages/Auth'
import Profile from './pages/Profile'

function Shell() {
  const { lang, toggle, t } = useLang()
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const loading = <p>{t('लोड हो रहा है...', 'Loading...')}</p>

  return (
    <>
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-xl items-center gap-3 px-4 py-3">
          <Link to="/" className="mr-auto text-xl font-bold">RozgaarX</Link>
          {session && (
            <button onClick={() => supabase.auth.signOut()} className="min-h-11 underline">
              {t('लॉगआउट', 'Log out')}
            </button>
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
          <Route path="/profile" element={
            session === undefined ? loading : session ? <Profile key={session.user.id} /> : <Navigate to="/login" replace />
          } />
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