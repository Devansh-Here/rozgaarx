-- RozgaarX 011: employer apni vacancies ke applicants dekhe
-- Naam/zila: candidate ne apply kiya hai. Passport: sirf share_passport = true par.
create or replace function public.employer_applicants()
returns table (
  application_id bigint, vacancy_title text, applied_at timestamptz,
  name text, district text, shared boolean,
  education text, experience text, skills jsonb)
language sql security definer set search_path to '' stable as $$
  select a.id, v.title_en, a.created_at,
         p.name, p.district, coalesce(p.share_passport, false),
         case when p.share_passport then p.education end,
         case when p.share_passport then p.experience end,
         case when p.share_passport then (
           select jsonb_agg(jsonb_build_object(
                    'skill_en', r.skill_en, 'skill_hi', r.skill_hi,
                    'score', r.score, 'total', r.total) order by r.skill_en)
           from public.assessment_results r
           where r.user_id = a.candidate_id and r.role = v.role) end
  from public.applications a
  join public.vacancies v on v.id = a.vacancy_id
  join public.employers e on e.id = v.employer_id
  join public.candidate_profiles p on p.user_id = a.candidate_id
  where e.owner_id = auth.uid()
    and e.review_status = 'approved'
    and v.status = 'approved'
  order by a.created_at desc;
$$;

revoke execute on function public.employer_applicants() from public, anon;
grant execute on function public.employer_applicants() to authenticated;