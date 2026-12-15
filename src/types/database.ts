export type AppRole = "student" | "teacher" | "school_admin" | "platform_admin";
export type AccountStatus = "pending" | "active" | "suspended" | "disabled";
export type AssignmentStatus = "draft" | "published" | "archived";
export type SubmissionStatus = "received" | "late" | "grading" | "graded";

export interface Profile {
  id: string;
  role: AppRole;
  school_id: string | null;
  display_name: string | null;
  avatar_path: string | null;
  locale: string;
  status: AccountStatus;
  last_seen_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface School {
  id: string;
  name: string;
  slug: string;
  city: string | null;
  country: string;
  timezone: string;
  default_locale: string;
  is_active: boolean;
}

export interface SessionContext {
  id: string;
  role: AppRole;
  school_id: string | null;
  status: AccountStatus;
  display_name: string | null;
  avatar_path: string | null;
  locale: string;
}
