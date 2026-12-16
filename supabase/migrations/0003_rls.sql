-- ================================================================
-- ClassConnect ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· 0003_rls.sql
-- Row Level Security : isolation ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©tablissement / classe / rÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â´le.
-- Principe : refuser par dÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©faut ; autoriser explicitement.
-- ================================================================

-- ----------------------------------------------------------------
-- 1. Activer RLS sur toutes les tables
-- ----------------------------------------------------------------
do $$
declare r record;
begin
  for r in
    select tablename
    from pg_tables
    where schemaname = 'public'
  loop
    execute format('alter table public.%I enable row level security', r.tablename);
    execute format('alter table public.%I force row level security', r.tablename);
  end loop;
end;
$$;

-- ----------------------------------------------------------------
-- 2. schools
-- ----------------------------------------------------------------
create policy schools_select on public.schools
  for select using (app.is_platform_admin() or id = app.my_school_id());
create policy schools_insert on public.schools
  for insert with check (app.is_platform_admin());
create policy schools_update on public.schools
  for update using (app.is_platform_admin() or app.is_school_admin(id))
  with check (app.is_platform_admin() or app.is_school_admin(id));
create policy schools_delete on public.schools
  for delete using (app.is_platform_admin());

-- ----------------------------------------------------------------
-- 3. Structure scolaire (campuses -> class_subjects)
-- ----------------------------------------------------------------
create policy campuses_select on public.campuses
  for select using (app.is_school_member(school_id));
create policy campuses_write on public.campuses
  for all using (app.is_school_admin(school_id))
  with check (app.is_school_admin(school_id));

create policy academic_years_select on public.academic_years
  for select using (app.is_school_member(school_id));
create policy academic_years_write on public.academic_years
  for all using (app.is_school_admin(school_id))
  with check (app.is_school_admin(school_id));

create policy cycles_select on public.cycles
  for select using (app.is_school_member(school_id));
create policy cycles_write on public.cycles
  for all using (app.is_school_admin(school_id))
  with check (app.is_school_admin(school_id));

create policy levels_select on public.levels
  for select using (app.is_school_member(school_id));
create policy levels_write on public.levels
  for all using (app.is_school_admin(school_id))
  with check (app.is_school_admin(school_id));

create policy tracks_select on public.tracks
  for select using (app.is_school_member(school_id));
create policy tracks_write on public.tracks
  for all using (app.is_school_admin(school_id))
  with check (app.is_school_admin(school_id));

create policy classes_select on public.classes
  for select using (app.can_access_class(id) or app.is_school_admin(school_id));
create policy classes_write on public.classes
  for all using (app.is_school_admin(school_id))
  with check (app.is_school_admin(school_id));

create policy subjects_select on public.subjects
  for select using (app.is_school_member(school_id));
create policy subjects_write on public.subjects
  for all using (app.is_school_admin(school_id))
  with check (app.is_school_admin(school_id));

create policy class_subjects_select on public.class_subjects
  for select using (app.can_access_class(class_id) or app.is_school_admin(school_id));
create policy class_subjects_write on public.class_subjects
  for all using (app.is_school_admin(school_id))
  with check (app.is_school_admin(school_id));

-- ----------------------------------------------------------------
-- 4. Profils
-- ----------------------------------------------------------------
-- Un profil public (pseudo/avatar/rÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â´le) est visible aux membres de la mÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Âªme ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©cole.
-- L'identitÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â© officielle est dans student_profiles/teacher_profiles (politiques sÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©parÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©es).
create policy profiles_select on public.profiles
  for select using (
    id = auth.uid()
    or app.is_platform_admin()
    or (school_id is not null and school_id = app.my_school_id())
  );
create policy profiles_insert on public.profiles
  for insert with check (id = auth.uid());
create policy profiles_update on public.profiles
  for update using (
    id = auth.uid() or app.is_platform_admin() or app.is_school_admin(school_id)
  )
  with check (
    id = auth.uid() or app.is_platform_admin() or app.is_school_admin(school_id)
  );

create policy student_profiles_select on public.student_profiles
  for select using (app.can_view_student_profile(profile_id));
create policy student_profiles_insert on public.student_profiles
  for insert with check (app.is_school_admin(school_id) or profile_id = auth.uid());
create policy student_profiles_update on public.student_profiles
  for update using (app.is_school_admin(school_id))
  with check (app.is_school_admin(school_id));

create policy teacher_profiles_select on public.teacher_profiles
  for select using (
    profile_id = auth.uid()
    or app.is_school_admin(school_id)
    or (school_id = app.my_school_id())
  );
create policy teacher_profiles_insert on public.teacher_profiles
  for insert with check (app.is_school_admin(school_id) or profile_id = auth.uid());
create policy teacher_profiles_update on public.teacher_profiles
  for update using (app.is_school_admin(school_id) or profile_id = auth.uid())
  with check (app.is_school_admin(school_id) or profile_id = auth.uid());

-- ----------------------------------------------------------------
-- 5. Inscriptions et affectations
-- ----------------------------------------------------------------
create policy enrollments_select on public.enrollments
  for select using (
    student_id = auth.uid()
    or app.is_school_admin(school_id)
    or app.teaches_class(class_id)
  );
create policy enrollments_write on public.enrollments
  for all using (app.is_school_admin(school_id))
  with check (app.is_school_admin(school_id));

create policy teacher_assignments_select on public.teacher_assignments
  for select using (
    teacher_id = auth.uid()
    or app.is_school_admin(school_id)
    or exists (
      select 1 from public.class_subjects cs
      where cs.id = teacher_assignments.class_subject_id and app.can_access_class(cs.class_id)
    )
  );
create policy teacher_assignments_write on public.teacher_assignments
  for all using (app.is_school_admin(school_id))
  with check (app.is_school_admin(school_id));

create policy invitations_select on public.invitations
  for select using (app.is_school_admin(school_id));
create policy invitations_write on public.invitations
  for all using (app.is_school_admin(school_id))
  with check (app.is_school_admin(school_id));

-- ----------------------------------------------------------------
-- 6. Canaux et messages
-- ----------------------------------------------------------------
create policy channels_select on public.channels
  for select using (app.can_access_channel(id));
create policy channels_insert on public.channels
  for insert with check (app.is_school_admin(school_id));
create policy channels_update on public.channels
  for update using (app.is_school_admin(school_id))
  with check (app.is_school_admin(school_id));
create policy channels_delete on public.channels
  for delete using (app.is_school_admin(school_id));

create policy channel_members_select on public.channel_members
  for select using (
    profile_id = auth.uid() or app.can_access_channel(channel_id)
  );
create policy channel_members_insert on public.channel_members
  for insert with check (
    profile_id = auth.uid() and app.can_access_channel(channel_id)
  );
create policy channel_members_update on public.channel_members
  for update using (profile_id = auth.uid())
  with check (profile_id = auth.uid());
create policy channel_members_delete on public.channel_members
  for delete using (profile_id = auth.uid() or exists (
    select 1 from public.channels c where c.id = channel_id and app.is_school_admin(c.school_id)
  ));

create policy messages_select on public.messages
  for select using (app.can_access_channel(channel_id));
create policy messages_insert on public.messages
  for insert with check (
    author_id = auth.uid()
    and app.can_access_channel(channel_id)
    and not exists (
      select 1 from public.channels c where c.id = channel_id and c.is_locked = true
    )
  );
create policy messages_update on public.messages
  for update using (author_id = auth.uid() or app.is_school_admin(school_id))
  with check (author_id = auth.uid() or app.is_school_admin(school_id));

create policy message_attachments_select on public.message_attachments
  for select using (exists (
    select 1 from public.messages m where m.id = message_id and app.can_access_channel(m.channel_id)
  ));
create policy message_attachments_insert on public.message_attachments
  for insert with check (exists (
    select 1 from public.messages m
    where m.id = message_id and m.author_id = auth.uid()
  ));

-- ----------------------------------------------------------------
-- 7. Annonces
-- ----------------------------------------------------------------
create policy announcements_select on public.announcements
  for select using (app.can_see_announcement(id));
create policy announcements_insert on public.announcements
  for insert with check (
    author_id = auth.uid()
    and (app.is_school_admin(school_id) or app.my_profile_role() = 'teacher')
  );
create policy announcements_update on public.announcements
  for update using (author_id = auth.uid() or app.is_school_admin(school_id))
  with check (author_id = auth.uid() or app.is_school_admin(school_id));
create policy announcements_delete on public.announcements
  for delete using (author_id = auth.uid() or app.is_school_admin(school_id));

create policy announcement_targets_select on public.announcement_targets
  for select using (exists (
    select 1 from public.announcements a where a.id = announcement_id and app.can_see_announcement(a.id)
  ));
create policy announcement_targets_write on public.announcement_targets
  for all using (exists (
    select 1 from public.announcements a
    where a.id = announcement_id and (a.author_id = auth.uid() or app.is_school_admin(a.school_id))
  ))
  with check (exists (
    select 1 from public.announcements a
    where a.id = announcement_id and (a.author_id = auth.uid() or app.is_school_admin(a.school_id))
  ));

-- ----------------------------------------------------------------
-- 8. Devoirs
-- ----------------------------------------------------------------
create policy assignments_select on public.assignments
  for select using (
    app.is_school_admin(school_id)
    or app.teaches_class_subject(class_subject_id)
    or (status = 'published' and exists (
      select 1 from public.class_subjects cs
      where cs.id = class_subject_id and app.is_enrolled_in_class(cs.class_id)
    ))
  );
create policy assignments_insert on public.assignments
  for insert with check (
    teacher_id = auth.uid() and app.teaches_class_subject(class_subject_id)
  );
create policy assignments_update on public.assignments
  for update using (app.is_teacher_of_assignment(id))
  with check (app.is_teacher_of_assignment(id));
create policy assignments_delete on public.assignments
  for delete using (app.is_teacher_of_assignment(id));

create policy assignment_attachments_select on public.assignment_attachments
  for select using (exists (
    select 1 from public.assignments a where a.id = assignment_id and (
      app.is_teacher_of_assignment(a.id)
      or (a.status = 'published' and exists (
        select 1 from public.class_subjects cs
        where cs.id = a.class_subject_id and app.is_enrolled_in_class(cs.class_id)
      ))
    )
  ));
create policy assignment_attachments_write on public.assignment_attachments
  for all using (exists (
    select 1 from public.assignments a where a.id = assignment_id and app.is_teacher_of_assignment(a.id)
  ))
  with check (exists (
    select 1 from public.assignments a where a.id = assignment_id and app.is_teacher_of_assignment(a.id)
  ));

-- ----------------------------------------------------------------
-- 9. Travaux (submissions)
-- ----------------------------------------------------------------
create policy submissions_select on public.submissions
  for select using (app.can_view_submission(id));
create policy submissions_insert on public.submissions
  for insert with check (
    student_id = auth.uid()
    and exists (
      select 1 from public.assignments a
      join public.class_subjects cs on cs.id = a.class_subject_id
      where a.id = assignment_id
        and a.status = 'published'
        and app.is_enrolled_in_class(cs.class_id)
    )
  );
create policy submissions_update on public.submissions
  for update using (
    (student_id = auth.uid() and exists (
      select 1 from public.assignments a
      where a.id = assignment_id and a.allow_resubmission = true
        and (a.due_at is null or now() <= a.due_at)
    ))
    or exists (
      select 1 from public.assignments a
      where a.id = assignment_id and app.is_teacher_of_assignment(a.id)
    )
  )
  with check (true);

create policy submission_files_select on public.submission_files
  for select using (app.can_view_submission(submission_id));
create policy submission_files_insert on public.submission_files
  for insert with check (exists (
    select 1 from public.submissions s where s.id = submission_id and s.student_id = auth.uid()
  ));
create policy submission_files_delete on public.submission_files
  for delete using (exists (
    select 1 from public.submissions s where s.id = submission_id and s.student_id = auth.uid()
  ));

create policy submission_feedback_select on public.submission_feedback
  for select using (app.can_view_submission(submission_id));
create policy submission_feedback_write on public.submission_feedback
  for all using (exists (
    select 1 from public.submissions s
    join public.assignments a on a.id = s.assignment_id
    where s.id = submission_id and app.is_teacher_of_assignment(a.id)
  ))
  with check (exists (
    select 1 from public.submissions s
    join public.assignments a on a.id = s.assignment_id
    where s.id = submission_id and app.is_teacher_of_assignment(a.id)
  ));

-- ----------------------------------------------------------------
-- 10. Notes
-- ----------------------------------------------------------------
create policy grade_periods_select on public.grade_periods
  for select using (app.is_school_member(school_id));
create policy grade_periods_write on public.grade_periods
  for all using (app.is_school_admin(school_id))
  with check (app.is_school_admin(school_id));

create policy grade_categories_select on public.grade_categories
  for select using (app.is_school_member(school_id));
create policy grade_categories_write on public.grade_categories
  for all using (app.is_school_admin(school_id))
  with check (app.is_school_admin(school_id));

-- ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â°lÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ve : uniquement ses notes publiÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©es. Prof : notes des classes/matiÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨res qu'il enseigne.
create policy grades_select on public.grades
  for select using (
    (student_id = auth.uid() and is_published = true)
    or app.is_school_admin(school_id)
    or app.teaches_class(class_id)
  );
create policy grades_insert on public.grades
  for insert with check (
    app.is_school_admin(school_id)
    or (teacher_id = auth.uid() and app.teaches_class(class_id))
  );
create policy grades_update on public.grades
  for update using (
    app.is_school_admin(school_id)
    or (teacher_id = auth.uid() and app.teaches_class(class_id))
  )
  with check (
    app.is_school_admin(school_id)
    or (teacher_id = auth.uid() and app.teaches_class(class_id))
  );
create policy grades_delete on public.grades
  for delete using (app.is_school_admin(school_id));

create policy grades_history_select on public.grades_history
  for select using (app.is_school_admin(school_id));
-- Pas de policy insert/update/delete pour grades_history : ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©crit uniquement par trigger.

-- ----------------------------------------------------------------
-- 11. Ressources
-- ----------------------------------------------------------------
create policy resources_select on public.resources
  for select using (
    app.is_school_admin(school_id)
    or (is_published = true and (
      class_subject_id is null
      or exists (
        select 1 from public.class_subjects cs
        where cs.id = resources.class_subject_id and app.can_access_class(cs.class_id)
      )
    ))
  );
create policy resources_insert on public.resources
  for insert with check (
    created_by = auth.uid()
    and (app.is_school_admin(school_id) or app.my_profile_role() = 'teacher')
  );
create policy resources_update on public.resources
  for update using (created_by = auth.uid() or app.is_school_admin(school_id))
  with check (created_by = auth.uid() or app.is_school_admin(school_id));
create policy resources_delete on public.resources
  for delete using (created_by = auth.uid() or app.is_school_admin(school_id));

-- ----------------------------------------------------------------
-- 12. Notifications / prÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©fÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©rences
-- ----------------------------------------------------------------
create policy notifications_select on public.notifications
  for select using (profile_id = auth.uid());
create policy notifications_update on public.notifications
  for update using (profile_id = auth.uid())
  with check (profile_id = auth.uid());
-- Insertion rÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©servÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©e au service role (triggers/backend).

create policy notification_preferences_select on public.notification_preferences
  for select using (profile_id = auth.uid());
create policy notification_preferences_write on public.notification_preferences
  for all using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

-- ----------------------------------------------------------------
-- 13. Objectifs ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©lÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ve
-- ----------------------------------------------------------------
create policy student_goals_select on public.student_goals
  for select using (student_id = auth.uid() or app.is_school_admin((select school_id from public.profiles where id = student_goals.student_id)));
create policy student_goals_write on public.student_goals
  for all using (student_id = auth.uid())
  with check (student_id = auth.uid());

-- ----------------------------------------------------------------
-- 14. Journaux
-- ----------------------------------------------------------------
create policy activity_logs_select on public.activity_logs
  for select using (app.is_school_admin(school_id) or app.is_platform_admin());
create policy audit_logs_select on public.audit_logs
  for select using (app.is_school_admin(school_id) or app.is_platform_admin());
-- Aucune écriture directe par les clients : via triggers/service role.

-- ----------------------------------------------------------------
-- 15. Paramètres plateforme
create policy platform_settings_select on public.platform_settings
  for select using (app.is_platform_admin());
create policy platform_settings_write on public.platform_settings
  for all using (app.is_platform_admin())
  with check (app.is_platform_admin());


