import { CheckCircle2, CircleDashed, CircleHelp, XCircle } from 'lucide-react'
import { useLang } from '../i18n'
import type { Status } from '../lib/skillGap'

const BADGE = {
  demonstrated: { icon: CheckCircle2, cls: 'bg-brand-100 text-brand-700', hi: 'दिखाया', en: 'Demonstrated' },
  developing: { icon: CircleDashed, cls: 'bg-warn-100 text-warn-700', hi: 'सीख रहे हैं', en: 'Developing' },
  missing: { icon: XCircle, cls: 'bg-danger-100 text-danger-700', hi: 'कमी है', en: 'Missing' },
  not_assessed: { icon: CircleHelp, cls: 'bg-info-100 text-info-700', hi: 'अभी जांचा नहीं', en: 'Not yet assessed' },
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