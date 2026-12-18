import { Link } from 'react-router-dom'
import { ArrowRight, Users } from 'lucide-react'
import { useLang } from '../i18n'

export default function Home() {
  const { t } = useLang()
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold leading-snug">
          {t('अपना हुनर पहचानें, सही काम पाएँ', 'Know your skills, find the right work')}
        </h1>
        <p className="mt-2 text-lg">
          {t('आपके लिए यह हमेशा मुफ़्त है।', 'It is always free for you.')}
        </p>
      </div>

      <Link
        to="/profile"
        className="flex min-h-16 items-center justify-between rounded-lg bg-leaf px-5 text-lg font-semibold text-white"
      >
        {t('खुद शुरू करें', 'Start on my own')}
        <ArrowRight aria-hidden />
      </Link>

      <section className="flex gap-3 border-t border-ink/15 pt-5">
        <Users className="shrink-0 text-leaf" aria-hidden />
        <div>
          <h2 className="font-semibold">{t('मदद लेकर रजिस्टर करें', 'Get help registering')}</h2>
          <p>{t('CSC या NGO सहायक के साथ रजिस्टर करें।', 'Register with a CSC or NGO helper.')}</p>
          <Link to="/assisted" className="mt-2 inline-flex min-h-12 items-center font-semibold text-leaf underline">
            {t('सहायक के रूप में शुरू करें', 'Start as a helper')}
          </Link>
        </div>
      </section>
    </div>
  )
}