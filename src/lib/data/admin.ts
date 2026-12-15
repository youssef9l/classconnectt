import { createClient } from "@/lib/supabase/server";

export async function getAdminDashboard(schoolId: string) {
  const supabase = await createClient();
  const [students, teachers, classes, activeStudents] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("school_id", schoolId).eq("role", "student"),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("school_id", schoolId).eq("role", "teacher"),
    supabase.from("classes").select("id", { count: "exact", head: true }).eq("school_id", schoolId).eq("is_archived", false),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("school_id", schoolId).eq("role", "student").eq("status", "active"),
  ]);
  return {
    students: students.count ?? 0,
    teachers: teachers.count ?? 0,
    classes: classes.count ?? 0,
    activeStudents: activeStudents.count ?? 0,
  };
}

export async function listClasses(schoolId: string) {
  const supabase = await createClient();
  return supabase
    .from("classes")
    .select("id,name,is_archived,capacity,levels(name),tracks(name),academic_years(name),campuses(name)")
    .eq("school_id", schoolId)
    .order("created_at", { ascending: false })
    .limit(100);
}

export async function listStudents(schoolId: string) {
  const supabase = await createClient();
  return supabase
    .from("profiles")
    .select("id,display_name,status,created_at,student_profiles(first_name,last_name,student_number),enrollments(status,classes(name))")
    .eq("school_id", schoolId)
    .eq("role", "student")
    .order("created_at", { ascending: false })
    .limit(100);
}

export async function listTeachers(schoolId: string) {
  const supabase = await createClient();
  return supabase
    .from("profiles")
    .select("id,display_name,status,created_at,teacher_profiles(first_name,last_name,specialty)")
    .eq("school_id", schoolId)
    .eq("role", "teacher")
    .order("created_at", { ascending: false })
    .limit(100);
}

export async function listSubjects(schoolId: string) {
  const supabase = await createClient();
  return supabase.from("subjects").select("id,name,code,is_active").eq("school_id", schoolId).order("name").limit(200);
}

export async function listStructure(schoolId: string) {
  const supabase = await createClient();
  const [campuses, years, levels, tracks] = await Promise.all([
    supabase.from("campuses").select("id,name").eq("school_id", schoolId).eq("is_active", true).order("name"),
    supabase.from("academic_years").select("id,name,is_current").eq("school_id", schoolId).order("starts_on", { ascending: false }),
    supabase.from("levels").select("id,name,cycles(name)").eq("school_id", schoolId).eq("is_active", true).order("position"),
    supabase.from("tracks").select("id,name,level_id").eq("school_id", schoolId).eq("is_active", true).order("name"),
  ]);
  return { campuses: campuses.data ?? [], years: years.data ?? [], levels: levels.data ?? [], tracks: tracks.data ?? [] };
}
