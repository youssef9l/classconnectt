-- ================================================================
-- ClassConnect · 0002_functions.sql
-- Helpers de sécurité (schema app), triggers métier, RPC.
-- ================================================================

-- Schema privé : non exposé via l'API Supabase.
create schema if not exists app;

-- ----------------------------------------------------------------
-- 1. Helpers d'autorisation
--    SECURITY DEFINER : évite la récursion des politiques RLS.
-- ----------------------------------------------------------------
create or replace function app.my_profile_role()
returns public.app_role
language sql stable security definer set search_path = public, pg_temp
as $$
  select p.role
  from public.profiles p
  where p.id = auth.uid() and p.status = 'active'
$$;

create or replace function app.my_school_id()
returns uuid
language sql stable security definer set search_path = public, pg_temp
as $$
  select p.school_id
  from public.profiles p
  where p.id = auth.uid() and p.status = 'active'
$$;

create or replace function app.is_platform_admin()
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.status = 'active' and p.role = 'platform_admin'
  )
$$;

create or replace function app.is_school_admin(p_school uuid)
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.status = 'active'
      and (p.role = 'platform_admin'
           or (p.role = 'school_admin' and p.school_id = p_school))
  )
$$;

create or replace function app.is_school_member(p_school uuid)
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.status = 'active'
      and (p.role = 'platform_admin' or p.school_id = p_school)
  )
$$;

create or replace function app.teaches_class(p_class uuid)
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.teacher_assignments ta
    join public.class_subjects cs on cs.id = ta.class_subject_id
    where cs.class_id = p_class and ta.teacher_id = auth.uid()
  ) or exists (
    select 1 from public.classes c
    where c.id = p_class and c.homeroom_teacher_id = auth.uid()
  )
$$;

create or replace function app.is_enrolled_in_class(p_class uuid)
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.enrollments e
    where e.class_id = p_class and e.student_id = auth.uid() and e.status = 'active'
  )
$$;

create or replace function app.can_access_class(p_class uuid)
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.classes c
    where c.id = p_class and (
      app.is_school_admin(c.school_id)
      or c.homeroom_teacher_id = auth.uid()
      or app.is_enrolled_in_class(c.id)
      or app.teaches_class(c.id)
    )
  )
$$;

create or replace function app.teaches_class_subject(p_cs uuid)
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.teacher_assignments ta
    where ta.class_subject_id = p_cs and ta.teacher_id = auth.uid()
  )
$$;

create or replace function app.is_teacher_of_assignment(p_assignment uuid)
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.assignments a
    where a.id = p_assignment
      and (app.teaches_class_subject(a.class_subject_id) or app.is_school_admin(a.school_id))
  )
$$;

create or replace function app.can_view_submission(p_submission uuid)
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.submissions s
    join public.assignments a on a.id = s.assignment_id
    where s.id = p_submission and (
      s.student_id = auth.uid()
      or app.teaches_class_subject(a.class_subject_id)
      or app.is_school_admin(s.school_id)
    )
  )
$$;

create or replace function app.can_access_channel(p_channel uuid)
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.channels c
    where c.id = p_channel and (
      app.is_school_admin(c.school_id)
      or (c.kind = 'class_general' and app.can_access_class(c.class_id))
      or (c.kind = 'subject' and exists (
            select 1 from public.class_subjects cs
            where cs.id = c.class_subject_id and app.can_access_class(cs.class_id)
          ))
      or (c.kind = 'private' and exists (
            select 1 from public.channel_members m
            where m.channel_id = c.id and m.profile_id = auth.uid()
          ))
    )
  )
$$;

create or replace function app.can_view_student_profile(p_student uuid)
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.student_profiles sp
    where sp.profile_id = p_student and (
      p_student = auth.uid()
      or app.is_school_admin(sp.school_id)
      or exists (
        select 1
        from public.enrollments e
        join public.class_subjects cs on cs.class_id = e.class_id
        join public.teacher_assignments ta on ta.class_subject_id = cs.id
        where e.student_id = p_student and ta.teacher_id = auth.uid() and e.status = 'active'
      )
    )
  )
$$;

create or replace function app.can_see_announcement(p_announcement uuid)
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  with my_classes as (
    select c.id, c.campus_id, c.level_id, c.track_id, l.cycle_id
    from public.classes c
    join public.levels l on l.id = c.level_id
    where c.id in (
      select e.class_id from public.enrollments e
      where e.student_id = auth.uid() and e.status = 'active'
      union
      select cs.class_id
      from public.teacher_assignments ta
      join public.class_subjects cs on cs.id = ta.class_subject_id
      where ta.teacher_id = auth.uid()
      union
      select c2.id from public.classes c2 where c2.homeroom_teacher_id = auth.uid()
    )
  )
  select exists (
    select 1 from public.announcements a
    where a.id = p_announcement and (
      a.author_id = auth.uid()
      or app.is_school_admin(a.school_id)
      or exists (
        select 1 from public.announcement_targets t
        where t.announcement_id = a.id and (
          t.audience = 'school'
          or (t.audience = 'campus' and exists (select 1 from my_classes mc where mc.campus_id = t.campus_id))
          or (t.audience = 'cycle'  and exists (select 1 from my_classes mc where mc.cycle_id = t.cycle_id))
          or (t.audience = 'level'  and exists (select 1 from my_classes mc where mc.level_id = t.level_id))
          or (t.audience = 'track'  and exists (select 1 from my_classes mc where mc.track_id = t.track_id))
          or (t.audience = 'class'  and exists (select 1 from my_classes mc where mc.id = t.class_id))
        )
      )
    )
  )
$$;

-- Conversion sûre d'un segment de chemin de stockage en uuid.
create or replace function app.safe_uuid(p_text text)
returns uuid
language plpgsql immutable
as $$
begin
  return p_text::uuid;
exception when others then
  return null;
end;
$$;

-- ----------------------------------------------------------------
-- 2. Création automatique du profil à l'inscription Supabase Auth
-- ----------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    nullif(trim(coalesce(new.raw_user_meta_data->>'display_name', '')), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------
-- 3. Protection des champs sensibles du profil
--    Un utilisateur ne peut pas s'attribuer un rôle ou un établissement.
-- ----------------------------------------------------------------
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_actor_role public.app_role;
  v_actor_school uuid;
begin
  -- Pas d'utilisateur authentifié (service role, migration) : autorisé.
  if auth.uid() is null then
    return new;
  end if;

  if new.role is distinct from old.role
     or new.school_id is distinct from old.school_id
     or new.status is distinct from old.status then
    select role, school_id into v_actor_role, v_actor_school
    from public.profiles
    where id = auth.uid() and status = 'active';

    if v_actor_role = 'platform_admin' then
      return new;
    end if;

    if v_actor_role = 'school_admin'
       and v_actor_school = old.school_id
       and new.role <> 'platform_admin'
       and new.school_id = old.school_id then
      return new;
    end if;

    raise exception 'Modification non autorisée du rôle, de l''établissement ou du statut';
  end if;

  return new;
end;
$$;

drop trigger if exists protect_profile_fields on public.profiles;
create trigger protect_profile_fields
  before update on public.profiles
  for each row execute function public.protect_profile_fields();

-- ----------------------------------------------------------------
-- 4. Devoirs / travaux
-- ----------------------------------------------------------------
create or replace function public.assignments_on_publish()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'published' and old.status <> 'published' then
    new.published_at := coalesce(new.published_at, now());
  end if;
  return new;
end;
$$;

drop trigger if exists assignments_on_publish on public.assignments;
create trigger assignments_on_publish
  before update on public.assignments
  for each row execute function public.assignments_on_publish();

create or replace function public.set_submission_late()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_due timestamptz;
begin
  select due_at into v_due from public.assignments where id = new.assignment_id;
  if new.status = 'received' and v_due is not null and now() > v_due then
    new.status := 'late';
  end if;
  return new;
end;
$$;

drop trigger if exists set_submission_late on public.submissions;
create trigger set_submission_late
  before insert on public.submissions
  for each row execute function public.set_submission_late();

-- ----------------------------------------------------------------
-- 5. Historique des notes (append-only)
-- ----------------------------------------------------------------
create or replace function public.log_grade_history()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if tg_op = 'UPDATE' then
    if new.value is distinct from old.value or new.comment is distinct from old.comment then
      insert into public.grades_history (grade_id, school_id, changed_by, old_value, new_value, old_comment, new_comment)
      values (new.id, new.school_id, auth.uid(), old.value, new.value, old.comment, new.comment);
    end if;
    return new;
  elsif tg_op = 'DELETE' then
    insert into public.grades_history (grade_id, school_id, changed_by, old_value, new_value, old_comment, new_comment)
    values (old.id, old.school_id, auth.uid(), old.value, null, old.comment, null);
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists log_grade_history on public.grades;
create trigger log_grade_history
  after update or delete on public.grades
  for each row execute function public.log_grade_history();

-- ----------------------------------------------------------------
-- 6. Canaux automatiques d'une classe
-- ----------------------------------------------------------------
create or replace function public.create_class_channels()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  insert into public.channels (school_id, kind, class_id, name)
  values (new.school_id, 'class_general', new.id, 'Groupe ' || new.name)
  on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists create_class_channels on public.classes;
create trigger create_class_channels
  after insert on public.classes
  for each row execute function public.create_class_channels();

create or replace function public.create_subject_channel()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_subject text;
  v_class text;
begin
  select s.name, c.name into v_subject, v_class
  from public.subjects s, public.classes c
  where s.id = new.subject_id and c.id = new.class_id;

  insert into public.channels (school_id, kind, class_id, class_subject_id, name)
  values (new.school_id, 'subject', new.class_id, new.id, v_subject || ' · ' || v_class)
  on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists create_subject_channel on public.class_subjects;
create trigger create_subject_channel
  after insert on public.class_subjects
  for each row execute function public.create_subject_channel();

-- ----------------------------------------------------------------
-- 7. Acceptation d'une invitation
--    Le rôle vient de l'invitation, jamais du client.
-- ----------------------------------------------------------------
create or replace function public.accept_invitation(
  p_code text,
  p_first_name text,
  p_last_name text
)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_inv public.invitations%rowtype;
  v_profile public.profiles%rowtype;
  v_class public.classes%rowtype;
  v_role public.app_role;
begin
  if auth.uid() is null then
    raise exception 'Authentification requise';
  end if;
  if coalesce(trim(p_first_name), '') = '' or coalesce(trim(p_last_name), '') = '' then
    raise exception 'Prénom et nom requis';
  end if;

  select * into v_profile from public.profiles where id = auth.uid() for update;
  if not found then
    raise exception 'Profil introuvable';
  end if;
  if v_profile.school_id is not null then
    raise exception 'Ce compte est déjà rattaché à un établissement';
  end if;

  select * into v_inv
  from public.invitations
  where code = p_code
    and used_count < max_uses
    and (expires_at is null or expires_at > now())
  for update;

  if not found then
    raise exception 'Invitation invalide ou expirée';
  end if;

  v_role := v_inv.role::text::public.app_role;

  update public.profiles
  set role = v_role,
      school_id = v_inv.school_id,
      status = 'active',
      display_name = coalesce(display_name, p_first_name || ' ' || left(p_last_name, 1) || '.')
  where id = auth.uid();

  if v_role = 'student' then
    insert into public.student_profiles (profile_id, school_id, first_name, last_name)
    values (auth.uid(), v_inv.school_id, trim(p_first_name), trim(p_last_name))
    on conflict (profile_id) do update
      set first_name = excluded.first_name, last_name = excluded.last_name;

    if v_inv.class_id is not null then
      select * into v_class from public.classes where id = v_inv.class_id;
      if found then
        insert into public.enrollments (school_id, student_id, class_id, academic_year_id)
        values (v_class.school_id, auth.uid(), v_class.id, v_class.academic_year_id)
        on conflict (student_id, academic_year_id) do nothing;
      end if;
    end if;
  elsif v_role = 'teacher' then
    insert into public.teacher_profiles (profile_id, school_id, first_name, last_name)
    values (auth.uid(), v_inv.school_id, trim(p_first_name), trim(p_last_name))
    on conflict (profile_id) do update
      set first_name = excluded.first_name, last_name = excluded.last_name;
  end if;

  update public.invitations set used_count = used_count + 1 where id = v_inv.id;

  insert into public.activity_logs (school_id, actor_id, action, entity_type, entity_id)
  values (v_inv.school_id, auth.uid(), 'invitation.accepted', 'invitation', v_inv.id);

  return jsonb_build_object(
    'school_id', v_inv.school_id,
    'role', v_role,
    'class_id', v_inv.class_id
  );
end;
$$;

grant execute on function public.accept_invitation(text, text, text) to authenticated;

-- Contexte de session pour le client (rôle, établissement, statut).
create or replace function public.get_my_context()
returns jsonb
language sql stable security definer set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'id', p.id,
    'role', p.role,
    'school_id', p.school_id,
    'status', p.status,
    'display_name', p.display_name,
    'avatar_path', p.avatar_path,
    'locale', p.locale
  )
  from public.profiles p
  where p.id = auth.uid()
$$;

grant execute on function public.get_my_context() to authenticated;

-- ----------------------------------------------------------------
-- 8. Droits d'exécution
-- ----------------------------------------------------------------
grant usage on schema app to authenticated;
grant execute on all functions in schema app to authenticated;
