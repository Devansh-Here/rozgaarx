-- RozgaarX step 2: role and skill requirement tables (reference data)
drop table if exists public.role_skill_requirements;
drop table if exists public.job_roles;

create table public.job_roles (
  role            text primary key,   -- same value as assessment_questions.role
  sector          text not null check (sector in ('green','blue')),
  title_en        text not null,
  title_hi        text not null,
  description_en  text not null,
  description_hi  text not null,
  safety_critical boolean not null default false
);

create table public.role_skill_requirements (
  role       text not null references public.job_roles(role) on delete cascade,
  skill      text not null,           -- same value as assessment_questions.skill
  skill_en   text not null,
  skill_hi   text not null,
  mandatory  boolean not null default false,
  weight     numeric not null default 1,
  primary key (role, skill)
);

alter table public.job_roles enable row level security;
alter table public.role_skill_requirements enable row level security;

create policy "read roles" on public.job_roles
  for select to authenticated using (true);
create policy "read reqs" on public.role_skill_requirements
  for select to authenticated using (true);
