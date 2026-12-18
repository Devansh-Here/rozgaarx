-- RozgaarX 010: employer registration + vacancy creation
alter table public.employers
  add column if not exists owner_id uuid unique references auth.users(id) on delete cascade;

drop policy if exists "owner reads employer" on public.employers;
create policy "owner reads employer" on public.employers
  for select to authenticated using (owner_id = (select auth.uid()));

drop policy if exists "owner reads vacancies" on public.vacancies;
create policy "owner reads vacancies" on public.vacancies
  for select to authenticated using (
    exists (select 1 from public.employers e
            where e.id = employer_id and e.owner_id = (select auth.uid())));

-- admin employer ko approve/reject kar sake
drop policy if exists "admin update employer" on public.employers;
create policy "admin update employer" on public.employers
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
grant update (review_status) on public.employers to authenticated;

-- hamesha 'pending' se shuru
create or replace function public.register_employer(p_name text, p_district text, p_contact text)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if trim(coalesce(p_name,'')) = '' or trim(coalesce(p_district,'')) = '' then
    raise exception 'name and district required';
  end if;
  insert into public.employers (owner_id, name, district, contact, review_status, is_sample)
  values (auth.uid(), left(trim(p_name),80), left(trim(p_district),80),
          left(coalesce(p_contact,''),80), 'pending', false);
end $$;

create or replace function public.create_vacancy(
  p_role text, p_title text, p_district text, p_district_hi text, p_pay text,
  p_availability text, p_licence text, p_expires date)
returns void language plpgsql security definer set search_path to '' as $$
declare v_emp uuid;
begin
  select id into v_emp from public.employers
  where owner_id = auth.uid() and review_status <> 'rejected';
  if v_emp is null then raise exception 'no active employer account'; end if;
  if trim(coalesce(p_title,'')) = '' or trim(coalesce(p_district,'')) = '' then
    raise exception 'title and district required';
  end if;
  if p_expires is null or p_expires < current_date then
    raise exception 'expiry date must be today or later';
  end if;
  insert into public.vacancies
    (employer_id, role, title_en, title_hi, district, district_hi, pay_range,
     availability, licence_required, status, expires_on, is_sample)
  values (v_emp, p_role, left(trim(p_title),100), left(trim(p_title),100),
    left(trim(p_district),80),
    left(coalesce(nullif(trim(p_district_hi),''), trim(p_district)),80),
    left(coalesce(p_pay,''),60), p_availability,
    nullif(left(trim(coalesce(p_licence,'')),80),''), 'pending', p_expires, false);
end $$;

revoke execute on function public.register_employer(text,text,text) from public, anon;
revoke execute on function public.create_vacancy(text,text,text,text,text,text,text,date) from public, anon;
grant execute on function public.register_employer(text,text,text) to authenticated;
grant execute on function public.create_vacancy(text,text,text,text,text,text,text,date) to authenticated;