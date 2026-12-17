import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !key) throw new Error('Supabase values missing in .env.local')

// sessionStorage: tab band hote hi login khatam (shared phone/computer ke liye)
export const supabase = createClient(url, key, {
  auth: { storage: window.sessionStorage },
})