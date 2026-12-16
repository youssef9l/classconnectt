-- RUN THIS IN SUPABASE SQL EDITOR (Run without RLS) to fix the signup loop

-- 1) Make sure the school exists
insert into public.schools (name, slug, city, country)
values ('Les Écoles Lahlou', 'les-ecoles-lahlou', 'Casablanca', 'MA')
on conflict (slug) do nothing;

-- 2) Fix self_register (schema uses is_active, not status) + birthdate optional
drop function if exists public.self_register(public.app_role, text, text, date, uuid);
create or replace function public.self_register(
  p_role public.app_role,
  p_first_name text,
  p_last_name text,
  p_birth_date date default null,
  p_school_id uuid default null
)
returns jsonb
language plpgsql security definer set search_path = public, app, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_school_id uuid;
  v_profile public.profiles%rowtype;
  v_exists boolean;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;
  if p_role not in ('student', 'teacher') then
    raise exception 'invalid_role';
  end if;
  if coalesce(trim(p_first_name), '') = '' or coalesce(trim(p_last_name), '') = '' then
    raise exception 'missing_name';
  end if;

  select exists(select 1 from public.profiles p where p.id = v_uid) into v_exists;
  if v_exists then
    select * into v_profile from public.profiles p where p.id = v_uid;
  end if;

  if p_school_id is not null then
    v_school_id := p_school_id;
  else
    v_school_id := coalesce(v_profile.school_id, (select s.id from public.schools s where s.is_active = true order by s.created_at asc limit 1));
  end if;
  if v_school_id is null then
    raise exception 'school_not_found';
  end if;

  if v_exists then
    if v_profile.status = 'active' and v_profile.school_id is not null and v_profile.role in ('school_admin','platform_admin') then
      return jsonb_build_object('status', 'already_registered', 'role', v_profile.role, 'school_id', v_profile.school_id);
    end if;
    update public.profiles
      set role = p_role,
          school_id = coalesce(v_profile.school_id, v_school_id),
          display_name = trim(p_first_name) || ' ' || left(trim(p_last_name), 1) || '.',
          status = 'active'
    where id = v_uid;
    v_school_id := coalesce(v_profile.school_id, v_school_id);
  else
    insert into public.profiles (id, role, school_id, display_name, status)
    values (
      v_uid,
      p_role,
      v_school_id,
      trim(p_first_name) || ' ' || left(trim(p_last_name), 1) || '.',
      'active'
    );
  end if;

  if p_role = 'student' then
    insert into public.student_profiles (profile_id, school_id, first_name, last_name, birth_date)
    values (v_uid, v_school_id, trim(p_first_name), trim(p_last_name), p_birth_date)
    on conflict (profile_id) do update
      set first_name = excluded.first_name, last_name = excluded.last_name, birth_date = excluded.birth_date;
  else
    insert into public.teacher_profiles (profile_id, school_id, first_name, last_name, birth_date)
    values (v_uid, v_school_id, trim(p_first_name), trim(p_last_name), p_birth_date)
    on conflict (profile_id) do update
      set first_name = excluded.first_name, last_name = excluded.last_name, birth_date = excluded.birth_date;
  end if;

  insert into public.audit_logs (school_id, actor_id, action, entity_type, entity_id, payload)
  values (v_school_id, v_uid, 'self_register', 'profile', v_uid, jsonb_build_object('role', p_role));

  return jsonb_build_object('status', 'ok', 'role', p_role, 'school_id', v_school_id);
end;
$$;

grant execute on function public.self_register(public.app_role, text, text, date, uuid) to authenticated;

-- 3) Fix RLS insert policies for self-signup
DROP POLICY IF EXISTS student_profiles_insert ON public.student_profiles;
CREATE POLICY student_profiles_insert ON public.student_profiles
  FOR INSERT WITH CHECK (app.is_school_admin(school_id) OR (profile_id = auth.uid() AND school_id = app.my_school_id()));

DROP POLICY IF EXISTS teacher_profiles_insert ON public.teacher_profiles;
CREATE POLICY teacher_profiles_insert ON public.teacher_profiles
  FOR INSERT WITH CHECK (app.is_school_admin(school_id) OR (profile_id = auth.uid() AND school_id = app.my_school_id()));
