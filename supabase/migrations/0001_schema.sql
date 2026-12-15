-- ================================================================
-- ClassConnect Ã‚Â· 0001_schema.sql
-- SchÃƒÂ©ma relationnel initial Ã¢â‚¬â€œ PostgreSQL 15+ (Supabase)
-- ConÃƒÂ§u pour : multi-ÃƒÂ©tablissements, multi-annÃƒÂ©es, milliers de classes.
-- ================================================================

-- ----------------------------------------------------------------
-- 1. Types ÃƒÂ©numÃƒÂ©rÃƒÂ©s
-- ----------------------------------------------------------------
create type public.app_role as enum ('student', 'teacher', 'school_admin', 'platform_admin');
create type public.account_status as enum ('pending', 'active', 'suspended', 'disabled');
create type public.enrollment_status as enum ('active', 'transferred', 'left', 'graduated');
create type public.invitation_role as enum ('student', 'teacher', 'school_admin');
create type public.channel_kind as enum ('class_general', 'subject', 'private', 'announcement');
create type public.channel_member_role as enum ('member', 'moderator');
create type public.assignment_status as enum ('draft', 'published', 'archived');
create type public.submission_status as enum ('received', 'late', 'grading', 'graded');
create type public.grade_category_kind as enum ('exam', 'test', 'homework', 'oral', 'participation', 'project', 'other');
create type public.resource_kind as enum ('youtube', 'pdf', 'document', 'link', 'image', 'other');
create type public.announcement_audience as enum ('school', 'campus', 'cycle', 'level', 'track', 'class');
create type public.notification_kind as enum (
  'assignment_new', 'assignment_due_soon', 'message_new', 'announcement_new',
  'submission_received', 'submission_graded', 'grade_published', 'resource_new',
  'enrollment_new', 'invitation', 'system'
);

-- ----------------------------------------------------------------
-- 2. Fonctions gÃƒÂ©nÃƒÂ©riques
-- ----------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ================================================================
-- 3. Organisation scolaire
-- ================================================================
create table public.schools (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  slug          text not null unique,
  city          text,
  country       text not null default 'MA',
  timezone      text not null default 'Africa/Casablanca',
  default_locale text not null default 'fr',
  is_active     boolean not null default true,
  settings      jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table public.campuses (
  id         uuid primary key default gen_random_uuid(),
  school_id  uuid not null references public.schools(id) on delete cascade,
  name       text not null,
  address    text,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  unique (school_id, name),
  unique (id, school_id)
);

create table public.academic_years (
  id         uuid primary key default gen_random_uuid(),
  school_id  uuid not null references public.schools(id) on delete cascade,
  name       text not null,
  starts_on  date not null,
  ends_on    date not null,
  is_current boolean not null default false,
  created_at timestamptz not null default now(),
  unique (school_id, name),
  unique (id, school_id),
  check (ends_on > starts_on)
);
create unique index academic_years_one_current
  on public.academic_years (school_id) where is_current;

create table public.cycles (
  id         uuid primary key default gen_random_uuid(),
  school_id  uuid not null references public.schools(id) on delete cascade,
  name       text not null,
  position   integer not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  unique (school_id, name),
  unique (id, school_id)
);

create table public.levels (
  id         uuid primary key default gen_random_uuid(),
  school_id  uuid not null references public.schools(id) on delete cascade,
  cycle_id   uuid not null,
  name       text not null,
  position   integer not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  unique (school_id, name),
  unique (id, school_id),
  foreign key (cycle_id, school_id) references public.cycles (id, school_id) on delete cascade
);

create table public.tracks (
  id         uuid primary key default gen_random_uuid(),
  school_id  uuid not null references public.schools(id) on delete cascade,
  level_id   uuid not null,
  name       text not null,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  unique (level_id, name),
  unique (id, school_id),
  foreign key (level_id, school_id) references public.levels (id, school_id) on delete cascade
);

create table public.classes (
  id                  uuid primary key default gen_random_uuid(),
  school_id           uuid not null references public.schools(id) on delete cascade,
  campus_id           uuid not null,
  academic_year_id    uuid not null,
  level_id            uuid not null,
  track_id            uuid,
  name                text not null,
  capacity            integer,
  homeroom_teacher_id uuid,           -- FK ajoutÃƒÂ©e aprÃƒÂ¨s profiles
  is_archived         boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  unique (id, school_id),
  foreign key (campus_id, school_id) references public.campuses (id, school_id),
  foreign key (academic_year_id, school_id) references public.academic_years (id, school_id),
  foreign key (level_id, school_id) references public.levels (id, school_id),
  foreign key (track_id, school_id) references public.tracks (id, school_id)
);
create unique index classes_unique_name
  on public.classes (academic_year_id, level_id, coalesce(track_id, '00000000-0000-0000-0000-000000000000'::uuid), name);

create table public.subjects (
  id         uuid primary key default gen_random_uuid(),
  school_id  uuid not null references public.schools(id) on delete cascade,
  name       text not null,
  code       text,
  color      text,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  unique (school_id, name),
  unique (id, school_id)
);

create table public.class_subjects (
  id               uuid primary key default gen_random_uuid(),
  school_id        uuid not null references public.schools(id) on delete cascade,
  class_id         uuid not null,
  subject_id       uuid not null,
  academic_year_id uuid not null,
  created_at       timestamptz not null default now(),
  unique (class_id, subject_id),
  unique (id, school_id),
  foreign key (class_id, school_id) references public.classes (id, school_id) on delete cascade,
  foreign key (subject_id, school_id) references public.subjects (id, school_id) on delete cascade
);

-- ================================================================
-- 4. Utilisateurs
-- ================================================================
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  role         public.app_role not null default 'student',
  school_id    uuid references public.schools(id),
  display_name text,                     -- pseudo affichÃƒÂ© dans les discussions
  avatar_path  text,
  locale       text not null default 'fr',
  status       public.account_status not null default 'pending',
  last_seen_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create unique index profiles_display_name_per_school
  on public.profiles (school_id, lower(display_name)) where display_name is not null;
create index profiles_school_idx on public.profiles (school_id);
create index profiles_role_idx on public.profiles (role);

-- IdentitÃƒÂ© officielle : privÃƒÂ©e, sÃƒÂ©parÃƒÂ©e du pseudo public.
create table public.student_profiles (
  profile_id    uuid primary key references public.profiles(id) on delete cascade,
  school_id     uuid not null references public.schools(id) on delete cascade,
  student_number text,
  first_name    text not null,
  last_name     text not null,
  birth_date    date,
  guardian_name text,
  guardian_phone text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (school_id, student_number)
);

create table public.teacher_profiles (
  profile_id    uuid primary key references public.profiles(id) on delete cascade,
  school_id     uuid not null references public.schools(id) on delete cascade,
  employee_number text,
  first_name    text not null,
  last_name     text not null,
  specialty     text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (school_id, employee_number)
);

alter table public.classes
  add constraint classes_homeroom_fk
  foreign key (homeroom_teacher_id) references public.profiles (id) on delete set null;

create table public.enrollments (
  id               uuid primary key default gen_random_uuid(),
  school_id        uuid not null references public.schools(id) on delete cascade,
  student_id       uuid not null references public.profiles(id) on delete cascade,
  class_id         uuid not null,
  academic_year_id uuid not null,
  status           public.enrollment_status not null default 'active',
  enrolled_at      timestamptz not null default now(),
  unique (student_id, academic_year_id),
  foreign key (class_id, school_id) references public.classes (id, school_id) on delete cascade
);
create index enrollments_class_idx on public.enrollments (class_id) where status = 'active';
create index enrollments_student_idx on public.enrollments (student_id);

create table public.teacher_assignments (
  id               uuid primary key default gen_random_uuid(),
  school_id        uuid not null references public.schools(id) on delete cascade,
  teacher_id       uuid not null references public.profiles(id) on delete cascade,
  class_subject_id uuid not null references public.class_subjects(id) on delete cascade,
  academic_year_id uuid not null,
  created_at       timestamptz not null default now(),
  unique (class_subject_id, teacher_id)
);
create index teacher_assignments_teacher_idx on public.teacher_assignments (teacher_id);
create index teacher_assignments_cs_idx on public.teacher_assignments (class_subject_id);

create table public.invitations (
  id          uuid primary key default gen_random_uuid(),
  school_id   uuid not null references public.schools(id) on delete cascade,
  role        public.invitation_role not null,
  email       text,
  code        text not null unique default replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''),
  class_id    uuid references public.classes(id) on delete set null,
  max_uses    integer not null default 1 check (max_uses > 0),
  used_count  integer not null default 0 check (used_count >= 0),
  expires_at  timestamptz,
  created_by  uuid not null references public.profiles(id),
  created_at  timestamptz not null default now()
);
create index invitations_school_idx on public.invitations (school_id);

-- ================================================================
-- 5. Discussions
-- ================================================================
create table public.channels (
  id               uuid primary key default gen_random_uuid(),
  school_id        uuid not null references public.schools(id) on delete cascade,
  kind             public.channel_kind not null,
  class_id         uuid,
  class_subject_id uuid,
  name             text not null,
  is_locked        boolean not null default false,
  created_at       timestamptz not null default now(),
  unique (id, school_id),
  foreign key (class_id, school_id) references public.classes (id, school_id) on delete cascade,
  foreign key (class_subject_id, school_id) references public.class_subjects (id, school_id) on delete cascade
);
create unique index channels_one_class_general
  on public.channels (class_id) where kind = 'class_general';
create unique index channels_one_subject
  on public.channels (class_subject_id) where kind = 'subject';

create table public.channel_members (
  channel_id  uuid not null references public.channels(id) on delete cascade,
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  member_role public.channel_member_role not null default 'member',
  joined_at   timestamptz not null default now(),
  last_read_at timestamptz,
  primary key (channel_id, profile_id)
);
create index channel_members_profile_idx on public.channel_members (profile_id);

create table public.messages (
  id         uuid primary key default gen_random_uuid(),
  school_id  uuid not null references public.schools(id) on delete cascade,
  channel_id uuid not null,
  author_id  uuid not null references public.profiles(id) on delete cascade,
  body       text,
  reply_to_id uuid references public.messages(id) on delete set null,
  is_deleted boolean not null default false,
  deleted_by uuid references public.profiles(id),
  edited_at  timestamptz,
  created_at timestamptz not null default now(),
  check (body is not null or is_deleted),
  foreign key (channel_id, school_id) references public.channels (id, school_id) on delete cascade
);
create index messages_channel_idx on public.messages (channel_id, created_at desc);
create index messages_author_idx on public.messages (author_id);

create table public.message_attachments (
  id           uuid primary key default gen_random_uuid(),
  school_id    uuid not null references public.schools(id) on delete cascade,
  message_id   uuid not null references public.messages(id) on delete cascade,
  storage_path text not null,
  file_name    text,
  mime_type    text,
  size_bytes   bigint,
  width        integer,
  height       integer,
  created_at   timestamptz not null default now()
);
create index message_attachments_message_idx on public.message_attachments (message_id);

-- ================================================================
-- 6. Annonces
-- ================================================================
create table public.announcements (
  id              uuid primary key default gen_random_uuid(),
  school_id       uuid not null references public.schools(id) on delete cascade,
  author_id       uuid not null references public.profiles(id) on delete cascade,
  title           text not null,
  body            text not null,
  attachment_path text,
  published_at    timestamptz not null default now(),
  expires_at      timestamptz,
  created_at      timestamptz not null default now()
);
create index announcements_school_idx on public.announcements (school_id, published_at desc);

create table public.announcement_targets (
  id              uuid primary key default gen_random_uuid(),
  announcement_id uuid not null references public.announcements(id) on delete cascade,
  audience        public.announcement_audience not null,
  campus_id       uuid references public.campuses(id) on delete cascade,
  cycle_id        uuid references public.cycles(id) on delete cascade,
  level_id        uuid references public.levels(id) on delete cascade,
  track_id        uuid references public.tracks(id) on delete cascade,
  class_id        uuid references public.classes(id) on delete cascade
);
create index announcement_targets_announcement_idx on public.announcement_targets (announcement_id);

-- ================================================================
-- 7. Devoirs et travaux
-- ================================================================
create table public.assignments (
  id                 uuid primary key default gen_random_uuid(),
  school_id          uuid not null references public.schools(id) on delete cascade,
  class_subject_id   uuid not null,
  teacher_id         uuid not null references public.profiles(id),
  academic_year_id   uuid not null,
  title              text not null,
  description        text,
  instructions       text,
  status             public.assignment_status not null default 'draft',
  published_at       timestamptz,
  due_at             timestamptz,
  allow_resubmission boolean not null default false,
  max_grade          numeric(4,2) not null default 20 check (max_grade > 0),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  unique (id, school_id),
  foreign key (class_subject_id, school_id) references public.class_subjects (id, school_id) on delete cascade
);
create index assignments_cs_idx on public.assignments (class_subject_id, created_at desc);
create index assignments_due_idx on public.assignments (due_at) where status = 'published';

create table public.assignment_attachments (
  id            uuid primary key default gen_random_uuid(),
  school_id     uuid not null references public.schools(id) on delete cascade,
  assignment_id uuid not null,
  storage_path  text not null,
  file_name     text,
  mime_type     text,
  size_bytes    bigint,
  created_at    timestamptz not null default now(),
  foreign key (assignment_id, school_id) references public.assignments (id, school_id) on delete cascade
);

create table public.submissions (
  id           uuid primary key default gen_random_uuid(),
  school_id    uuid not null references public.schools(id) on delete cascade,
  assignment_id uuid not null,
  student_id   uuid not null references public.profiles(id) on delete cascade,
  status       public.submission_status not null default 'received',
  submitted_at timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (assignment_id, student_id),
  unique (id, school_id),
  foreign key (assignment_id, school_id) references public.assignments (id, school_id) on delete cascade
);
create index submissions_student_idx on public.submissions (student_id);
create index submissions_status_idx on public.submissions (assignment_id, status);

create table public.submission_files (
  id            uuid primary key default gen_random_uuid(),
  school_id     uuid not null references public.schools(id) on delete cascade,
  submission_id uuid not null,
  storage_path  text not null,
  file_name     text,
  mime_type     text,
  size_bytes    bigint,
  page_index    integer not null default 0,
  width         integer,
  height        integer,
  created_at    timestamptz not null default now(),
  foreign key (submission_id, school_id) references public.submissions (id, school_id) on delete cascade
);
create index submission_files_submission_idx on public.submission_files (submission_id, page_index);

create table public.submission_feedback (
  id            uuid primary key default gen_random_uuid(),
  school_id     uuid not null references public.schools(id) on delete cascade,
  submission_id uuid not null references public.submissions(id) on delete cascade,
  teacher_id    uuid not null references public.profiles(id),
  comment       text,
  grade         numeric(4,2),
  published_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (submission_id)
);

-- ================================================================
-- 8. Notes
-- ================================================================
create table public.grade_periods (
  id               uuid primary key default gen_random_uuid(),
  school_id        uuid not null references public.schools(id) on delete cascade,
  academic_year_id uuid not null references public.academic_years(id) on delete cascade,
  name             text not null,
  starts_on        date,
  ends_on          date,
  position         integer not null default 0,
  is_published     boolean not null default false,
  created_at       timestamptz not null default now(),
  unique (school_id, academic_year_id, name)
);

create table public.grade_categories (
  id          uuid primary key default gen_random_uuid(),
  school_id   uuid not null references public.schools(id) on delete cascade,
  subject_id  uuid references public.subjects(id) on delete cascade,
  name        text not null,
  kind        public.grade_category_kind not null default 'test',
  coefficient numeric(4,2) not null default 1 check (coefficient > 0),
  created_at  timestamptz not null default now()
);
create unique index grade_categories_unique
  on public.grade_categories (school_id, coalesce(subject_id, '00000000-0000-0000-0000-000000000000'::uuid), name);

create table public.grades (
  id               uuid primary key default gen_random_uuid(),
  school_id        uuid not null references public.schools(id) on delete cascade,
  academic_year_id uuid not null,
  period_id        uuid references public.grade_periods(id) on delete set null,
  category_id      uuid references public.grade_categories(id) on delete set null,
  class_id         uuid not null,
  subject_id       uuid not null,
  student_id       uuid not null references public.profiles(id) on delete cascade,
  teacher_id       uuid references public.profiles(id) on delete set null,
  value            numeric(4,2) not null,
  max_value        numeric(4,2) not null default 20,
  coefficient      numeric(4,2) not null default 1 check (coefficient > 0),
  comment          text,
  is_published     boolean not null default false,
  published_at     timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  check (value >= 0 and value <= max_value),
  foreign key (class_id, school_id) references public.classes (id, school_id) on delete cascade,
  foreign key (subject_id, school_id) references public.subjects (id, school_id) on delete cascade
);
create index grades_student_idx on public.grades (student_id, subject_id);
create index grades_class_idx on public.grades (class_id, subject_id, period_id);

create table public.grades_history (
  id          uuid primary key default gen_random_uuid(),
  grade_id    uuid not null,
  school_id   uuid not null,
  changed_by  uuid,
  old_value   numeric(4,2),
  new_value   numeric(4,2),
  old_comment text,
  new_comment text,
  changed_at  timestamptz not null default now()
);
create index grades_history_grade_idx on public.grades_history (grade_id, changed_at desc);

-- ================================================================
-- 9. Ressources pÃƒÂ©dagogiques
-- ================================================================
create table public.resources (
  id               uuid primary key default gen_random_uuid(),
  school_id        uuid not null references public.schools(id) on delete cascade,
  subject_id       uuid,
  class_subject_id uuid,
  level_id         uuid,
  title            text not null,
  description      text,
  kind             public.resource_kind not null default 'link',
  url              text,
  storage_path     text,
  created_by       uuid not null references public.profiles(id) on delete cascade,
  is_published     boolean not null default true,
  created_at       timestamptz not null default now(),
  check (url is not null or storage_path is not null),
  foreign key (subject_id, school_id) references public.subjects (id, school_id) on delete cascade,
  foreign key (class_subject_id, school_id) references public.class_subjects (id, school_id) on delete cascade,
  foreign key (level_id, school_id) references public.levels (id, school_id) on delete cascade
);
create index resources_school_idx on public.resources (school_id, created_at desc);

-- ================================================================
-- 10. Notifications
-- ================================================================
create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  school_id  uuid references public.schools(id) on delete cascade,
  kind       public.notification_kind not null,
  title      text not null,
  body       text,
  link       text,
  is_read    boolean not null default false,
  read_at    timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_profile_idx on public.notifications (profile_id, is_read, created_at desc);

create table public.notification_preferences (
  profile_id  uuid primary key references public.profiles(id) on delete cascade,
  in_app      boolean not null default true,
  push        boolean not null default false,
  email       boolean not null default false,
  muted_kinds public.notification_kind[] not null default '{}'
);

-- ================================================================
-- 11. Suivi ÃƒÂ©lÃƒÂ¨ve
-- ================================================================
create table public.student_goals (
  id               uuid primary key default gen_random_uuid(),
  student_id       uuid not null references public.profiles(id) on delete cascade,
  academic_year_id uuid not null references public.academic_years(id) on delete cascade,
  subject_id       uuid references public.subjects(id) on delete cascade,
  target           numeric(4,2) not null check (target >= 0 and target <= 20),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create unique index student_goals_unique
  on public.student_goals (student_id, academic_year_id, coalesce(subject_id, '00000000-0000-0000-0000-000000000000'::uuid));

-- ================================================================
-- 12. Journalisation
-- ================================================================
create table public.activity_logs (
  id          uuid primary key default gen_random_uuid(),
  school_id   uuid references public.schools(id) on delete cascade,
  actor_id    uuid references public.profiles(id) on delete set null,
  action      text not null,
  entity_type text,
  entity_id   uuid,
  metadata    jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index activity_logs_school_idx on public.activity_logs (school_id, created_at desc);

create table public.audit_logs (
  id          uuid primary key default gen_random_uuid(),
  school_id   uuid references public.schools(id) on delete cascade,
  actor_id    uuid references public.profiles(id) on delete set null,
  action      text not null,
  entity_type text,
  entity_id   uuid,
  before      jsonb,
  after       jsonb,
  ip          text,
  created_at  timestamptz not null default now()
);
create index audit_logs_school_idx on public.audit_logs (school_id, created_at desc);

-- ================================================================
-- 13. Paramètres plateforme
-- ================================================================
create table public.platform_settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

-- ================================================================
-- 14. Triggers updated_at
-- ================================================================
do $$
declare t text;
begin
  foreach t in array array[
    'schools', 'classes', 'profiles', 'student_profiles', 'teacher_profiles',
    'assignments', 'submissions', 'submission_feedback', 'grades', 'student_goals', 'platform_settings'
  ] loop
    execute format(
      'create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t
    );
  end loop;
end;
$$;



