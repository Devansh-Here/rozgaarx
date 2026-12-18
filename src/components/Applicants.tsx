import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useLang } from '../i18n'

type Skill = { skill_en: string; skill_hi: string; score: number; total: number }
type Row = {
  application_id: number; vacancy_title: string; applied_at: string
  name: string; district: string; shared: boolean
  education: string | null; experience: string | null; skills: Skill[] | null
}

export default function Applicants() {
  const { t } = useLang()
  const [rows, setRows] = useState<Row[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    supabase.rpc('employer_applicants').then(({ data, error }) => {
      if (error) setFailed(true)
      else setRows(data as Row[])
    })
  }, [])

  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold">{t('आवेदक', 'Applicants')}</h2>
      {failed && <p role="alert">{t('आवेदक लोड नहीं हुए। पेज रीफ़्रेश करें।', 'Applicants did not load. Refresh the page.')}</p>}
      {rows?.length === 0 && <p>{t('अभी कोई आवेदन नहीं।', 'No applications yet.')}</p>}
      {rows?.map((a) => (
        <div key={a.application_id} className="space-y-2 rounded-card border border-ink/15 bg-white p-4 shadow-card">
          <p className="font-bold">{a.name}</p>
          <p className="text-sm">{a.district}. {a.vacancy_title}, {new Date(a.applied_at).toLocaleDateString('en-IN')}</p>
          {!a.shared ? (
            <p className="text-sm">{t('उम्मीदवार ने स्किल पासपोर्ट साझा नहीं किया है।', 'The candidate has not shared their Skill Passport.')}</p>
          ) : (
            <div className="space-y-1 text-sm">
              <p>{t('पढ़ाई', 'Education')}: {a.education}</p>
              {a.experience && <p>{t('अनुभव (खुद बताया)', 'Experience (self-declared)')}: {a.experience}</p>}
              {a.skills ? (
                <>
                  <p className="font-semibold">{t('प्लेटफ़ॉर्म टेस्ट (सर्टिफ़िकेट नहीं)', 'Platform test (not a certificate)')}</p>
                  <ul>
                    {a.skills.map((s) => <li key={s.skill_en}>{t(s.skill_hi, s.skill_en)}: {s.score}/{s.total}</li>)}
                  </ul>
                </>
              ) : (
                <p>{t('इस काम का टेस्ट नहीं दिया।', 'No test taken for this role.')}</p>
              )}
            </div>
          )}
        </div>
      ))}
    </section>
  )
}