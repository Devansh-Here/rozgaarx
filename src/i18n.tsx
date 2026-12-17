import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Lang = 'hi' | 'en'

type LangValue = {
  lang: Lang
  toggle: () => void
  t: (hi: string, en: string) => string
}

const LangContext = createContext<LangValue | null>(null)

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('hi')

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const value: LangValue = {
    lang,
    toggle: () => setLang((l) => (l === 'hi' ? 'en' : 'hi')),
    t: (hi, en) => (lang === 'hi' ? hi : en),
  }

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang must be used inside LangProvider')
  return ctx
}