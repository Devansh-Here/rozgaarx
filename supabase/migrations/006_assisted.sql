create table if not exists public.operators (
  user_id         uuid primary key references auth.users(id) on delete cascade,
  org_name        text not null default '',
  approval_status text not null default 'pending'
                  check (approval_status in ('pending','approved','rejected'))
);
alter table public.operators enable row level security;

create or replace function public.is_operator()
returns boolean language sql security definer set search_path to '' stable as $$
  select exists (select 1 from public.operators
                 where user_id = auth.uid() and approval_status = 'approved');
$$;

drop policy if exists "read own operator row" on public.operators;
create policy "read own operator row" on public.operators
  for select to authenticated using ((select auth.uid()) = user_id);

create table if not exists public.assisted_candidates (
  id           uuid primary key default gen_random_uuid(),
  operator_id  uuid not null references auth.users(id),
  name         text not null,
  district     text not null,
  education    text not null,
  experience   text not null default '',
  interest     text not null,
  availability text not null,
  consent_at   timestamptz not null,
  confirmed_at timestamptz,
  created_at   timestamptz not null default now()
);
alter table public.assisted_candidates enable row level security;
drop policy if exists "operator reads own candidates" on public.assisted_candidates;
create policy "operator reads own candidates" on public.assisted_candidates
  for select to authenticated
  using (operator_id = (select auth.uid()) and public.is_operator());

create table if not exists public.assisted_results (
  candidate_id uuid not null references public.assisted_candidates(id) on delete cascade,
  role         text not null,
  skill        text not null,
  skill_hi     text not null,
  skill_en     text not null,
  score        integer not null,
  total        integer not null,
  assessed_at  timestamptz not null default now(),
  primary key (candidate_id, role, skill)
);
alter table public.assisted_results enable row level security;
drop policy if exists "operator reads own results" on public.assisted_results;
create policy "operator reads own results" on public.assisted_results
  for select to authenticated using (
    public.is_operator() and exists (
      select 1 from public.assisted_candidates c
      where c.id = candidate_id and c.operator_id = (select auth.uid())));

create table if not exists public.assisted_registration_logs (
  id           bigint generated always as identity primary key,
  operator_id  uuid not null,
  candidate_id uuid,
  action       text not null,
  created_at   timestamptz not null default now()
);
alter table public.assisted_registration_logs enable row level security;
drop policy if exists "read own or admin logs" on public.assisted_registration_logs;
create policy "read own or admin logs" on public.assisted_registration_logs
  for select to authenticated
  using (operator_id = (select auth.uid()) or public.is_admin());

-- consent ke saath candidate banana: consent time server decide karta hai
create or replace function public.create_assisted_candidate(
  p_name text, p_district text, p_education text, p_experience text,
  p_interest text, p_availability text)
returns uuid language plpgsql security definer set search_path to '' as $$
declare v_id uuid;
begin
  if not public.is_operator() then raise exception 'not an approved operator'; end if;
  insert into public.assisted_candidates
    (operator_id, name, district, education, experience, interest, availability, consent_at)
  values (auth.uid(), left(p_name,80), left(p_district,80), p_education,
          left(coalesce(p_experience,''),200), p_interest, p_availability, now())
  returning id into v_id;
  insert into public.assisted_registration_logs (operator_id, candidate_id, action)
  values (auth.uid(), v_id, 'consent_recorded'), (auth.uid(), v_id, 'profile_entered');
  return v_id;
end $$;

-- wahi scoring logic, candidate ID ke saath
create or replace function public.submit_assisted_assessment(
  p_candidate uuid, p_role text, p_answers jsonb)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if not public.is_operator() then raise exception 'not an approved operator'; end if;
  if not exists (select 1 from public.assisted_candidates
                 where id = p_candidate and operator_id = auth.uid()) then
    raise exception 'candidate not assigned to you';
  end if;
  if p_answers is null or exists (
    select 1 from public.assessment_questions q
    where q.role = p_role and not (p_answers ? q.id::text)
  ) then raise exception 'incomplete'; end if;

  insert into public.assisted_results (candidate_id, role, skill, skill_hi, skill_en, score, total)
  select p_candidate, q.role, q.skill, q.skill_hi, q.skill_en,
         count(*) filter (where p_answers ->> q.id::text = q.correct::text), count(*)
  from public.assessment_questions q
  where q.role = p_role
  group by q.role, q.skill, q.skill_hi, q.skill_en
  on conflict (candidate_id, role, skill)
  do update set score = excluded.score, total = excluded.total, assessed_at = now();

  insert into public.assisted_registration_logs (operator_id, candidate_id, action)
  values (auth.uid(), p_candidate, 'assessment_submitted:' || p_role);
end $$;

-- candidate ne padhkar confirm kiya
create or replace function public.confirm_assisted_candidate(p_candidate uuid)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if not public.is_operator() then raise exception 'not an approved operator'; end if;
  update public.assisted_candidates set confirmed_at = now()
  where id = p_candidate and operator_id = auth.uid();
  if not found then raise exception 'candidate not assigned to you'; end if;
  insert into public.assisted_registration_logs (operator_id, candidate_id, action)
  values (auth.uid(), p_candidate, 'candidate_confirmed');
end $$;

revoke execute on function public.is_operator() from public, anon;
revoke execute on function public.create_assisted_candidate(text,text,text,text,text,text) from public, anon;
revoke execute on function public.submit_assisted_assessment(uuid,text,jsonb) from public, anon;
revoke execute on function public.confirm_assisted_candidate(uuid) from public, anon;
grant execute on function public.is_operator() to authenticated;
grant execute on function public.create_assisted_candidate(text,text,text,text,text,text) to authenticated;
grant execute on function public.submit_assisted_assessment(uuid,text,jsonb) to authenticated;
grant execute on function public.confirm_assisted_candidate(uuid) to authenticated;

grant select on public.operators, public.assisted_candidates,
                public.assisted_results, public.assisted_registration_logs to authenticated;