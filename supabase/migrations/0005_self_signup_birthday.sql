-- ================================================================
-- 0005_self_signup_birthday.sql
-- Adds birthday + self-registration (student/teacher) + birthday notifications helper.
-- ================================================================

alter table public.student_profiles add column if not exists birth_date date;
alter table public.teacher_profiles add column if not exists birth_date date;

-- Self registration: user chooses role (student/teacher only), provides real name + birthday.
-- Picks the single active school by default (Les Ecoles Lahlou). If multiple schools exist, p_school_id is required.
create or replace function public.self_register(
  p_role public.app_role,
  p_first_name text,
  p_last_name text,
  p_birth_date date,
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
  if p_birth_date is null then
    raise exception 'missing_birth_date';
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
    -- complete registration if profile was auto-created by trigger (pending/no school) or same-role re-submit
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

-- Birthday notifications (idempotent per day/profile/recipient)
create or replace function public.generate_birthday_notifications()
returns integer
language plpgsql security definer set search_path = public, app, pg_temp
as $$
declare
  r record;
  v_recipient uuid;
  v_name text;
  v_title text;
  v_body text;
  v_count integer := 0;
begin
  for r in
    select sp.profile_id, sp.school_id, sp.first_name, sp.last_name, 'student'::text as kind
    from public.student_profiles sp
    join public.profiles p on p.id = sp.profile_id and p.status = 'active'
    where sp.birth_date is not null
      and extract(month from sp.birth_date) = extract(month from current_date)
      and extract(day from sp.birth_date) = extract(day from current_date)
    union all
    select tp.profile_id, tp.school_id, tp.first_name, tp.last_name, 'teacher'::text as kind
    from public.teacher_profiles tp
    join public.profiles p on p.id = tp.profile_id and p.status = 'active'
    where tp.birth_date is not null
      and extract(month from tp.birth_date) = extract(month from current_date)
      and extract(day from tp.birth_date) = extract(day from current_date)
  loop
    v_name := trim(coalesce(r.first_name,'') || ' ' || coalesce(r.last_name,''));
    v_title := 'Anniversaire aujourd''hui';
    v_body := 'C''est l''anniversaire de ' || v_name || ' aujourd''hui. Souhaitez-lui un joyeux anniversaire en privé.';

    for v_recipient in
      select p.id
      from public.profiles p
      where p.school_id = r.school_id
        and p.status = 'active'
        and p.id <> r.profile_id
    loop
      -- for students, notify same-class students/teachers only when possible
      if r.kind = 'student' then
        if exists (
          select 1
          from public.enrollments e_b
          join public.enrollments e_r on e_r.class_id = e_b.class_id and e_r.status = 'active'
          where e_b.student_id = r.profile_id and e_b.status = 'active' and e_r.student_id = v_recipient
        ) or exists (
          select 1
          from public.enrollments e_b
          join public.teacher_assignments ta on ta.class_subject_id in (select cs.id from public.class_subjects cs where cs.class_id = e_b.class_id)
          where e_b.student_id = r.profile_id and e_b.status = 'active' and ta.teacher_id = v_recipient
        ) or exists (
          select 1 from public.profiles ap where ap.id = v_recipient and ap.role in ('school_admin','platform_admin')
        ) then
          insert into public.notifications (profile_id, kind, title, body, payload)
          select v_recipient, 'system', v_title, v_body, jsonb_build_object('type','birthday','birthday_profile_id', r.profile_id, 'date', current_date)
          where not exists (
            select 1 from public.notifications n
            where n.profile_id = v_recipient
              and n.kind = 'system' and (n.payload->>'type') = 'birthday'
              and (n.payload->>'birthday_profile_id') = r.profile_id::text
              and (n.payload->>'date') = current_date::text
          );
          if found then v_count := v_count + 1; end if;
        end if;
      else
        -- teacher birthday: notify school members
        insert into public.notifications (profile_id, kind, title, body, payload)
        select v_recipient, 'system', v_title, v_body, jsonb_build_object('type','birthday','birthday_profile_id', r.profile_id, 'date', current_date)
        where not exists (
          select 1 from public.notifications n
          where n.profile_id = v_recipient
            and n.kind = 'system' and (n.payload->>'type') = 'birthday'
            and (n.payload->>'birthday_profile_id') = r.profile_id::text
            and (n.payload->>'date') = current_date::text
        );
        if found then v_count := v_count + 1; end if;
      end if;
    end loop;
  end loop;

  return v_count;
end;
$$;

grant execute on function public.generate_birthday_notifications() to authenticated;