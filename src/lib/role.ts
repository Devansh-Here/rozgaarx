import { supabase } from './supabase'

export type Role = 'candidate' | 'operator' | 'employer' | 'admin'

const PRIORITY: Role[] = ['admin', 'operator', 'employer', 'candidate']

export const homePath = (r: Role) =>
  ({ candidate: '/profile', operator: '/assisted', employer: '/employer', admin: '/admin' })[r]

export function setActiveRole(r: Role) {
  sessionStorage.setItem('rx_role', r)
  window.dispatchEvent(new Event('rx-role'))
}

// Server-side check. Candidate = default role for every account.
export async function hasRole(role: Role, uid: string): Promise<boolean> {
  if (role === 'candidate') return true
  if (role === 'operator') {
    const { data, error } = await supabase.rpc('is_operator')
    return !error && data === true
  }
  if (role === 'admin') {
    const { data, error } = await supabase.rpc('is_admin')
    return !error && data === true
  }
  const { data, error } = await supabase.from('employers').select('id').eq('owner_id', uid).limit(1)
  return !error && !!data && data.length > 0
}

export async function resolveRole(uid: string): Promise<Role> {
  const pref = sessionStorage.getItem('rx_role') as Role | null
  if (pref && (await hasRole(pref, uid))) return pref
  for (const r of PRIORITY) if (await hasRole(r, uid)) return r
  return 'candidate'
}