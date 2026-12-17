import { CheckCircle2, CircleDashed, CircleHelp, XCircle } from 'lucide-react'
import { useLang } from '../i18n'
import type { Status } from '../lib/skillGap'

const BADGE = {
  demonstrated: { icon: CheckCircle2, cls: 'bg-brand-100 text-brand-700', hi: 'दिखाया', en: 'Demonstrated' },
  developing: { icon: CircleDashed, cls: 'bg-saffron-100 text-saffron-500', hi: 'सीख रहे हैं', en: 'Developing' },
  missing: { icon: XCircle, cls: 'bg-red-100 text-red-700', hi: 'कमी है', en: 'Missing' },
  not_assessed: { icon: CircleHelp, cls: 'bg-ink/10 text-ink/70', hi: 'अभी जांचा नहीं', en: 'Not yet assessed' },
} satisfies Record<Status, { icon: typeof CheckCircle2; cls: string; hi: string; en: string }>

export default function SkillStatusBadge({ status }: { status: Status }) {
  const { lang } = useLang()
  const b = BADGE[status]
  const Icon = b.icon
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-semibold ${b.cls}`}>
      <Icon className="size-4" aria-hidden />
      {lang === 'hi' ? b.hi : b.en}
    </span>
  )
}