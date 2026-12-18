import { useEffect, useState } from 'react'
import { Check, HardHat } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useLang } from '../i18n'
import type { GapRow } from '../lib/skillGap'

type Task = {
  id: number; skill: string; ord: number
  title_hi: string; title_en: string; detail_hi: string; detail_en: string
  minutes: number; practical: boolean
}

export default function Roadmap({ roleId, gaps }: { roleId: string; gaps: GapRow[] }) {
  const { t } = useLang()
  const [tasks, setTasks] = useState<Task[]>([])
  const [done, setDone] = useState<Set<number>>(new Set())
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [saveErr, setSaveErr] = useState(false)

  useEffect(() => {
    let alive = true
    ;(async () => {
      const [tk, pr] = await Promise.all([
        supabase.from('learning_tasks')
          .select('id, skill, ord, title_hi, title_en, detail_hi, detail_en, minutes, practical')
          .eq('role', roleId).order('ord'),
        supabase.from('task_progress').select('task_id'),
      ])
      if (!alive) return
      if (tk.error || pr.error) return setState('error')
      setTasks((tk.data ?? []) as Task[])
      setDone(new Set((pr.data ?? []).map((p) => p.task_id as number)))
      setState('ready')
    })()
    return () => { alive = false }
  }, [roleId])

  async function toggle(id: number, on: boolean) {
    setSaveErr(false)
    setDone((d) => { const n = new Set(d); if (on) n.add(id); else n.delete(id); return n })
    const { error } = on
      ? await supabase.from('task_progress').insert({ task_id: id })
      : await supabase.from('task_progress').delete().eq('task_id', id)
    if (error && error.code !== '23505') {
      setSaveErr(true)
      setDone((d) => { const n = new Set(d); if (on) n.delete(id); else n.add(id); return n })
    }
  }

  if (state === 'loading') return <p>{t('लोड हो रहा है...', 'Loading...')}</p>
  if (state === 'error') return <p role="alert">{t('रोडमैप लोड नहीं हो सका।', 'Could not load the roadmap.')}</p>

  const gapSkills = gaps.map((g) => g.skill)
  const mine = tasks.filter((x) => gapSkills.includes(x.skill))
  if (mine.length === 0) {
    return (
      <section className="rounded-lg border border-ink/20 bg-white p-4">
        <h2 className="text-lg font-bold">{t('सीखने का रोडमैप', 'Learning roadmap')}</h2>
        <p>{gaps.length === 0
          ? t('सभी स्किल में आपका स्कोर अच्छा है। अब नौकरियाँ देखें।', 'Your score is good in all skills. Now look at jobs.')
          : t('इन स्किल के लिए अभी कोई टास्क नहीं है।', 'There are no tasks for these skills yet.')}</p>
      </section>
    )
  }

  const total = mine.reduce((s, x) => s + x.minutes, 0)
  const finished = mine.filter((x) => done.has(x.id)).length

  return (
    <section className="space-y-3 rounded-lg border border-ink/20 bg-white p-4">
      <h2 className="text-lg font-bold">{t('सीखने का रोडमैप', 'Learning roadmap')}</h2>
      <p className="text-sm">
        {t(`कुल करीब ${total} मिनट (अंदाज़ा, गारंटी नहीं)`, `About ${total} minutes in total (an estimate, not a guarantee)`)}
      </p>
      <div className="h-2 overflow-hidden rounded-full bg-ink/10" role="progressbar"
        aria-valuemin={0} aria-valuemax={mine.length} aria-valuenow={finished}>
        <div className="h-full rounded-full bg-brand-500 transition-all duration-500"
          style={{ width: `${(finished / mine.length) * 100}%` }} />
      </div>
      <p className="text-sm">{finished} / {mine.length} {t('टास्क पूरे', 'tasks done')}</p>

      {gaps.filter((g) => mine.some((x) => x.skill === g.skill)).map((g) => (
        <div key={g.skill}>
          <h3 className="mt-2 font-semibold">{t(g.skill_hi, g.skill_en)}</h3>
          <ul className="divide-y divide-ink/15">
            {mine.filter((x) => x.skill === g.skill).map((x) => (
              <li key={x.id} className="py-2">
                <label className="flex min-h-12 items-start gap-3">
                  <input type="checkbox" checked={done.has(x.id)} onChange={(e) => toggle(x.id, e.target.checked)}
                    className="mt-1 size-6 shrink-0" />
                  <span>
                    <span className="font-semibold">{t(x.title_hi, x.title_en)}</span>
                    <span className="block text-sm">{t(x.detail_hi, x.detail_en)}</span>
                    <span className="mt-1 flex items-center gap-2 text-xs">
                      {done.has(x.id) && <Check size={14} aria-hidden />}
                      ~{x.minutes} {t('मिनट', 'min')}
                      {x.practical && (
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <HardHat size={14} aria-hidden />{t('प्रशिक्षक की निगरानी ज़रूरी', 'Needs a trained supervisor')}
                        </span>
                      )}
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {saveErr && <p role="alert" className="text-red-700">{t('सेव नहीं हुआ। फिर कोशिश करें।', 'Not saved. Try again.')}</p>}
      <p className="text-xs">
        {t('ये RozgaarX के अभ्यास टास्क हैं। इन्हें पूरा करने से आपकी स्किल स्थिति अपने आप नहीं बदलती; टेस्ट दोबारा दें।',
           'These are RozgaarX practice tasks. Completing them does not change your skill status; retake the test.')}
      </p>
    </section>
  )
}