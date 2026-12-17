# RozgaarX

Discover. Develop. Get Hired. A Hindi/English, skill-first career platform for India's
rural and semi-urban workforce (blue/green-collar roles). ENIGMA 2.0, problem EN2-51.

## Stack
Vite + React 19 + TypeScript, Tailwind CSS v4, react-router, Supabase (Auth + Postgres + RLS).

## Run locally
```bash
npm install
cp .env.example .env.local   # fill in the Supabase URL and anon key
npm run dev
```

## Database
Run `supabase/schema.sql` in the Supabase SQL editor. Assessment questions are
seeded separately.

## Status
- [x] Hindi/English UI, email login
- [x] Candidate profile
- [x] Role assessments (solar, EV, electrical, waste) with server-side scoring
- [ ] Skill-gap analysis, career recommendations
- [ ] Job matching, employer/admin review
- [ ] Assisted Registration Mode (consent + audit log)
- [ ] Learning roadmap, Skill Passport

Assessments are short quizzes, not certificates. Sample data is for demo only.
