import { ShieldAlert } from 'lucide-react'
import { useLang } from '../i18n'

export default function SafetyNotice() {
  const { t } = useLang()
  return (
    <div className="flex gap-2 rounded-xl bg-saffron-100 p-3 text-sm">
      <ShieldAlert className="size-5 shrink-0 text-saffron-500" aria-hidden />
      <p>
        {t(
          'यह टेस्ट प्रैक्टिकल ट्रेनिंग का विकल्प नहीं है। बिजली या EV का काम केवल प्रशिक्षित व्यक्ति की निगरानी में करें।',
          'This quiz is not a substitute for practical training. Do electrical or EV work only under trained supervision.',
        )}
      </p>
    </div>
  )
}