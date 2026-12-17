import { Globe } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { LANGUAGES } from '../lang/languages'
import { setLanguage } from '../lang'

export default function LanguageSwitcher({ className = '' }: { className?: string }) {
  const { i18n } = useTranslation()
  return (
    <label
      className={`relative inline-flex min-h-11 items-center gap-2 rounded-full border border-white/40 px-3 ${className}`}
    >
      <Globe className="size-4" aria-hidden />
      <span className="sr-only">Language</span>
      <select
        value={i18n.language}
        onChange={(e) => void setLanguage(e.target.value)}
        className="cursor-pointer bg-transparent pr-1 text-sm font-semibold outline-none"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code} className="text-ink">
            {l.native}
          </option>
        ))}
      </select>
    </label>
  )
}