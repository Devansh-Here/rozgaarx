import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import hi from './locales/hi.json'

const loaders = import.meta.glob('./locales/*.json')
const saved = localStorage.getItem('rx_lang') || 'hi'

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, hi: { translation: hi } },
  lng: saved === 'en' ? 'en' : 'hi',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export async function setLanguage(code: string) {
  if (!i18n.hasResourceBundle(code, 'translation')) {
    const load = loaders[`./locales/${code}.json`]
    if (load) {
      const mod = (await load()) as { default: object }
      i18n.addResourceBundle(code, 'translation', mod.default)
    }
  }
  await i18n.changeLanguage(code)
  localStorage.setItem('rx_lang', code)
  document.documentElement.lang = code
}

// Saved language en/hi ke alawa kuch hai to refresh par bhi load ho
if (saved !== 'en' && saved !== 'hi') void setLanguage(saved)

export default i18n