-- ================================================================
-- ClassConnect · 0004_storage.sql
-- Buckets privés + politiques de stockage.
-- Convention de chemin : {school_id}/...
-- ================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('submissions', 'submissions', false, 15728640, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('messages', 'messages', false, 15728640, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('assignments', 'assignments', false, 20971520, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('resources', 'resources', false, 20971520, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('announcements', 'announcements', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do nothing;

-- ----------------------------------------------------------------
-- AVATARS
--   chemin : {profile_id}/avatar.ext
-- ----------------------------------------------------------------
create policy storage_avatars_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'avatars'
    and (
      name like auth.uid()::text || '/%'
      or app.safe_uuid((storage.foldername(name))[1]) in (
        select p.id from public.profiles p
        where p.school_id = app.my_school_id()
      )
      or app.is_platform_admin()
    )
  );

create policy storage_avatars_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and name like auth.uid()::text || '/%'
  );

create policy storage_avatars_update on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and name like auth.uid()::text || '/%')
  with check (bucket_id = 'avatars' and name like auth.uid()::text || '/%');

create policy storage_avatars_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and name like auth.uid()::text || '/%');

-- ----------------------------------------------------------------
-- SUBMISSIONS (travaux élèves)
--   chemin : {school_id}/{class_id}/{assignment_id}/{student_id}/{filename}
-- ----------------------------------------------------------------
create policy storage_submissions_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'submissions'
    and (
      (storage.foldername(name))[4] = auth.uid()::text
      or app.is_school_admin(app.safe_uuid((storage.foldername(name))[1]))
      or app.teaches_class(app.safe_uuid((storage.foldername(name))[2]))
    )
  );

create policy storage_submissions_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'submissions'
    and (storage.foldername(name))[4] = auth.uid()::text
    and app.is_enrolled_in_class(app.safe_uuid((storage.foldername(name))[2]))
  );

create policy storage_submissions_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'submissions'
    and (storage.foldername(name))[4] = auth.uid()::text
  );

-- ----------------------------------------------------------------
-- MESSAGES (pièces jointes de discussion)
--   chemin : {school_id}/{channel_id}/{message_id}/{filename}
-- ----------------------------------------------------------------
create policy storage_messages_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'messages'
    and app.can_access_channel(app.safe_uuid((storage.foldername(name))[2]))
  );

create policy storage_messages_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'messages'
    and app.can_access_channel(app.safe_uuid((storage.foldername(name))[2]))
  );

create policy storage_messages_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'messages'
    and (
      app.is_school_admin(app.safe_uuid((storage.foldername(name))[1]))
      or owner = auth.uid()
    )
  );

-- ----------------------------------------------------------------
-- ASSIGNMENTS (pièces jointes des devoirs)
--   chemin : {school_id}/{class_id}/{assignment_id}/{filename}
-- ----------------------------------------------------------------
create policy storage_assignments_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'assignments'
    and (
      app.can_access_class(app.safe_uuid((storage.foldername(name))[2]))
      or app.is_school_admin(app.safe_uuid((storage.foldername(name))[1]))
    )
  );

create policy storage_assignments_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'assignments'
    and (
      app.teaches_class(app.safe_uuid((storage.foldername(name))[2]))
      or app.is_school_admin(app.safe_uuid((storage.foldername(name))[1]))
    )
  );

create policy storage_assignments_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'assignments'
    and (
      app.teaches_class(app.safe_uuid((storage.foldername(name))[2]))
      or app.is_school_admin(app.safe_uuid((storage.foldername(name))[1]))
    )
  );

-- ----------------------------------------------------------------
-- RESOURCES
--   chemin : {school_id}/{subject_id|_}/{filename}
-- ----------------------------------------------------------------
create policy storage_resources_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'resources'
    and app.is_school_member(app.safe_uuid((storage.foldername(name))[1]))
  );

create policy storage_resources_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'resources'
    and (
      app.is_school_admin(app.safe_uuid((storage.foldername(name))[1]))
      or (app.my_profile_role() = 'teacher' and app.my_school_id() = app.safe_uuid((storage.foldername(name))[1]))
    )
  );

create policy storage_resources_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'resources'
    and (
      app.is_school_admin(app.safe_uuid((storage.foldername(name))[1]))
      or owner = auth.uid()
    )
  );

-- ----------------------------------------------------------------
-- ANNOUNCEMENTS
--   chemin : {school_id}/{announcement_id}/{filename}
-- ----------------------------------------------------------------
create policy storage_announcements_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'announcements'
    and app.is_school_member(app.safe_uuid((storage.foldername(name))[1]))
  );

create policy storage_announcements_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'announcements'
    and (
      app.is_school_admin(app.safe_uuid((storage.foldername(name))[1]))
      or (app.my_profile_role() = 'teacher' and app.my_school_id() = app.safe_uuid((storage.foldername(name))[1]))
    )
  );

create policy storage_announcements_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'announcements'
    and (
      app.is_school_admin(app.safe_uuid((storage.foldername(name))[1]))
      or owner = auth.uid()
    )
  );
