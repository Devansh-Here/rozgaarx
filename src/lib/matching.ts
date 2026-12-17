import { computeGap, type Req, type Result } from './skillGap'

export interface Vacancy {
  id: string; role: string
  title_en: string; title_hi: string
  district: string; district_hi: string
  pay_range: string
  availability: 'full' | 'part'
  licence_required: string | null
  status: string; expires_on: string; is_sample: boolean
  employers?: { name: string } | null
}
export interface Profile { district: string; availability: string; interest: string }

export type Text = { hi: string; en: string }
export interface Criterion { key: string; weight: number; matched: boolean; note: Text }
export interface Match {
  vacancy: Vacancy
  eligible: boolean
  blockers: Text[]
  score: number            // 0-100, sirf scored criteria par
  criteria: Criterion[]
  safetyCritical: boolean
}

const norm = (s: string) => s.trim().toLowerCase()

// Prototype weights (blueprint). Experience (15%) score nahi hota: profile mein sirf free text hai.
const W = { skill: 40, location: 25, availability: 10, preference: 10 }

export function matchVacancies(
  vacancies: Vacancy[], profile: Profile,
  reqs: Req[], results: Result[], safetyRoles: Set<string>,
): Match[] {
  const today = new Date().toISOString().slice(0, 10)
  const d = norm(profile.district)

  const matches = vacancies
    // hard filter 1: active (RLS bhi yahi karta hai, yahan dobara check)
    .filter((v) => v.status === 'approved' && v.expires_on >= today)
    .map((v): Match => {
      const rows = computeGap(reqs.filter((r) => r.role === v.role), results)
      const total = rows.reduce((s, r) => s + r.weight, 0) || 1
      const earned = rows.reduce((s, r) => s + r.weight * ((r.pct ?? 0) / 100), 0)
      const assessed = rows.filter((r) => r.pct !== null).length
      const skillPct = Math.round((earned / total) * 100)
      const mandatoryOpen = rows.filter((r) => r.mandatory && r.status !== 'demonstrated').length

      const locOk = d !== '' && (d === norm(v.district) || d === v.district_hi.trim())
      const availOk = profile.availability === v.availability
      const prefOk = profile.interest === v.role

      const criteria: Criterion[] = [
        {
          key: 'skill', weight: W.skill, matched: skillPct >= 70 && mandatoryOpen === 0,
          note: assessed === 0
            ? { hi: 'इस काम का टेस्ट अभी नहीं दिया', en: 'You have not taken the test for this work yet' }
            : { hi: `स्किल फ़िट ${skillPct}% (${assessed}/${rows.length} स्किल जाँची गईं)`,
                en: `Skill fit ${skillPct}% (${assessed}/${rows.length} skills assessed)` },
        },
        {
          key: 'location', weight: W.location, matched: locOk,
          note: locOk
            ? { hi: 'आपका ज़िला मेल खाता है', en: 'Your district matches' }
            : { hi: `ज़िला मेल नहीं खाता (नौकरी: ${v.district_hi})`, en: `District does not match (job: ${v.district})` },
        },
        {
          key: 'availability', weight: W.availability, matched: availOk,
          note: availOk
            ? { hi: 'समय मेल खाता है', en: 'Availability matches' }
            : { hi: 'समय मेल नहीं खाता', en: 'Availability does not match' },
        },
        {
          key: 'preference', weight: W.preference, matched: prefOk,
          note: prefOk
            ? { hi: 'आपकी रुचि वाला काम', en: 'Matches the work you are interested in' }
            : { hi: 'आपकी चुनी रुचि से अलग काम', en: 'Different from the work you chose' },
        },
      ]

      const wTotal = criteria.reduce((s, c) => s + c.weight, 0)
      const got = (c: Criterion) =>
        c.key === 'skill' ? skillPct : c.matched ? 100 : 0
      const score = Math.round(criteria.reduce((s, c) => s + c.weight * got(c), 0) / wTotal)

      // hard filter 2: mandatory licence (abhi platform par kisi ke paas verified credential nahi)
      const blockers: Text[] = v.licence_required
        ? [{ hi: `ज़रूरी लाइसेंस: ${v.licence_required} (अभी प्रमाणित नहीं)`,
             en: `Required licence: ${v.licence_required} (not verified yet)` }]
        : []

      return { vacancy: v, eligible: blockers.length === 0, blockers, score, criteria,
               safetyCritical: safetyRoles.has(v.role) }
    })

  return matches.sort((a, b) =>
    Number(b.eligible) - Number(a.eligible) || b.score - a.score)
}