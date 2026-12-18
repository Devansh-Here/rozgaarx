import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': Deno.env.get('ALLOWED_ORIGIN') ?? 'http://localhost:5173',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

const roles: Record<string, string> = {
  solar: 'Solar Installation Assistant',
  ev: 'EV Service Assistant',
  electrical: 'Electrician Helper',
  waste: 'Waste Recycling Operator',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const token = req.headers.get('Authorization')?.replace('Bearer ', '')
    const apikey = req.headers.get('apikey')
    if (!token || !apikey) return reply({ error: 'login' }, 401)

    const db = createClient(Deno.env.get('SUPABASE_URL')!, apikey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    })
    const { data: auth } = await db.auth.getUser(token)
    if (!auth.user) return reply({ error: 'login' }, 401)

    const { role, lang } = await req.json()
    if (!Object.hasOwn(roles, role) || !['hi', 'en'].includes(lang)) return reply({ error: 'input' }, 400)

    const { data: rows, error } = await db
      .from('assessment_results').select('skill_en, score, total').eq('role', role).eq('user_id', auth.user.id)
    if (error || !rows?.length) return reply({ error: 'no results' }, 400)

    const { data: allowed, error: quotaError } = await db.rpc('use_ai_quota')
if (quotaError) {
  console.error('quota', quotaError.message)
  return reply({ error: 'server' }, 500)
}
if (!allowed) return reply({ error: 'limit' }, 429)

    // naam, zila ya email AI ko nahi bhejte
    const skills = rows.map((r) => `${r.skill_en}: ${r.score}/${r.total}`).join(', ')
    const prompt = `You guide a beginner in rural India. Target role: ${roles[role]}.
Short quiz results: ${skills}.
Write in ${lang === 'hi' ? 'simple Hindi (Devanagari)' : 'simple English'}.
Return only JSON: {"summary": "2 sentences", "steps": ["up to 3 safe learning steps"]}.
A quiz does not prove practical skill. Do not promise jobs, invent courses, vacancies or certificates,
or suggest unsupervised hazardous work.`

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${Deno.env.get('GROQ_API_KEY')}`,
      },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        model: Deno.env.get('GROQ_MODEL') ?? 'openai/gpt-oss-120b',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        reasoning_effort: 'low',
        max_completion_tokens: 1500,
      }),
    })
    if (!res.ok) {
      console.error('Groq status', res.status)
      return reply({ error: 'ai' }, 502)
    }

    const out = JSON.parse((await res.json()).choices[0].message.content)
    if (typeof out.summary !== 'string' || !Array.isArray(out.steps) ||
        !out.steps.every((s: unknown) => typeof s === 'string')) {
      return reply({ error: 'ai' }, 502)
    }
    return reply({
      summary: out.summary.slice(0, 600),
      steps: out.steps.slice(0, 3).map((s: string) => s.slice(0, 300)),
    })
  } catch (e) {
    console.error(e instanceof Error ? e.name : 'error')
    return reply({ error: 'server' }, 500)
  }
})