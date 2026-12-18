import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { setLanguage } from './lang'

export type Lang = 'hi' | 'en'

type LangValue = {
  lang: Lang          // purane pages ke liye: 'hi' ya 'en' (baaki bhashaon mein 'en')
  code: string        // asli chuni hui bhasha, jaise 'mr'
  toggle: () => void
  t: (hi: string, en: string) => string
}

const LangContext = createContext<LangValue | null>(null)

export function LangProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation()
  const lang: Lang = i18n.language === 'hi' ? 'hi' : 'en'

  useEffect(() => {
    document.documentElement.lang = i18n.language
  }, [i18n.language])

  const value: LangValue = {
    lang,
    code: i18n.language,
    toggle: () => void setLanguage(lang === 'hi' ? 'en' : 'hi'),
    t: (hi, en) => {
      if (i18n.language === 'hi') return hi
      if (i18n.language === 'en') return en
      // baaki bhashayein: English string = key, "tx" object mein dhoondo
      const bundle = i18n.getResourceBundle(i18n.language, 'translation') as
        { tx?: Record<string, string> } | undefined
      return bundle?.tx?.[en] || en   // na mile to English
    },
  }

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang must be used inside LangProvider')
  return ctx
}