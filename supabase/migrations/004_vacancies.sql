create table if not exists public.employers (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  district      text not null,
  contact       text not null default '',
  review_status text not null default 'pending'
                check (review_status in ('pending','approved','rejected')),
  is_sample     boolean not null default true
);

create table if not exists public.vacancies (
  id               uuid primary key default gen_random_uuid(),
  employer_id      uuid not null references public.employers(id) on delete cascade,
  role             text not null references public.job_roles(role),
  title_en         text not null,
  title_hi         text not null,
  district         text not null,
  pay_range        text not null default '',
  availability     text not null check (availability in ('full','part')),
  licence_required text,
  status           text not null default 'pending'
                   check (status in ('pending','approved','rejected')),
  expires_on       date not null,
  is_sample        boolean not null default true
);

alter table public.employers enable row level security;
alter table public.vacancies enable row level security;

drop policy if exists "read approved employers" on public.employers;
create policy "read approved employers" on public.employers
  for select to authenticated using (review_status = 'approved');

drop policy if exists "read live vacancies" on public.vacancies;
create policy "read live vacancies" on public.vacancies
  for select to authenticated using (
    status = 'approved'
    and expires_on >= current_date
    and exists (select 1 from public.employers e
                where e.id = employer_id and e.review_status = 'approved')
  );

grant select on public.employers to authenticated;
grant select on public.vacancies to authenticated;