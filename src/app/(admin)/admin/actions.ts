"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth/session";

function str(v: FormDataEntryValue | null) {
  return String(v ?? "").trim();
}

export async function createClassAction(formData: FormData) {
  const { profile, supabase } = await requireProfile(["school_admin", "platform_admin"]);
  if (!profile.school_id) redirect("/admin/classes?error=no_school");
  const name = str(formData.get("name"));
  const campus_id = str(formData.get("campus_id"));
  const academic_year_id = str(formData.get("academic_year_id"));
  const level_id = str(formData.get("level_id"));
  const track_id = str(formData.get("track_id")) || null;
  const capacityRaw = str(formData.get("capacity"));
  const capacity = capacityRaw ? Number(capacityRaw) : null;
  if (!name || !campus_id || !academic_year_id || !level_id) redirect("/admin/classes/nouvelle?error=missing");

  const { error } = await supabase.from("classes").insert({
    school_id: profile.school_id,
    name,
    campus_id,
    academic_year_id,
    level_id,
    track_id,
    capacity: Number.isFinite(capacity as number) ? capacity : null,
  });
  if (error) redirect(`/admin/classes/nouvelle?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/admin/classes");
  redirect("/admin/classes?created=1");
}

export async function createSubjectAction(formData: FormData) {
  const { profile, supabase } = await requireProfile(["school_admin", "platform_admin"]);
  if (!profile.school_id) redirect("/admin/matieres?error=no_school");
  const name = str(formData.get("name"));
  const code = str(formData.get("code")) || null;
  if (!name) redirect("/admin/matieres?error=missing");
  const { error } = await supabase.from("subjects").insert({ school_id: profile.school_id, name, code });
  if (error) redirect(`/admin/matieres?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/admin/matieres");
  redirect("/admin/matieres?created=1");
}

export async function createInvitationAction(formData: FormData) {
  const { profile, supabase, user } = await requireProfile(["school_admin", "platform_admin"]);
  if (!profile.school_id) redirect("/admin/eleves?error=no_school");
  const role = str(formData.get("role")) as "student" | "teacher";
  const email = str(formData.get("email")) || null;
  const class_id = str(formData.get("class_id")) || null;
  if (role !== "student" && role !== "teacher") redirect("/admin/eleves?error=role");
  const { data, error } = await supabase.from("invitations").insert({
    school_id: profile.school_id,
    role,
    email,
    class_id: role === "student" ? class_id : null,
    created_by: user.id,
  }).select("code").maybeSingle();
  if (error) redirect(`/admin/${role === "teacher" ? "professeurs" : "eleves"}?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/admin/eleves");
  revalidatePath("/admin/professeurs");
  const code = data?.code ? `&code=${encodeURIComponent(data.code)}` : "";
  redirect(`/admin/${role === "teacher" ? "professeurs" : "eleves"}?created=1${code}`);
}

export async function createStructureAction(formData: FormData) {
  const { profile, supabase } = await requireProfile(["school_admin", "platform_admin"]);
  if (!profile.school_id) redirect("/admin/parametres?error=no_school");
  const kind = str(formData.get("kind"));
  const name = str(formData.get("name"));
  if (!name || !kind) redirect("/admin/parametres?error=missing");
  const school_id = profile.school_id;
  let error = null as any;
  if (kind === "campus") ({ error } = await supabase.from("campuses").insert({ school_id, name }));
  else if (kind === "academic_year") {
    const starts_on = str(formData.get("starts_on"));
    const ends_on = str(formData.get("ends_on"));
    const is_current = formData.get("is_current") === "on";
    ({ error } = await supabase.from("academic_years").insert({ school_id, name, starts_on, ends_on, is_current }));
  } else if (kind === "cycle") ({ error } = await supabase.from("cycles").insert({ school_id, name, position: Number(str(formData.get("position")) || 0) }));
  else if (kind === "level") ({ error } = await supabase.from("levels").insert({ school_id, name, cycle_id: str(formData.get("cycle_id")), position: Number(str(formData.get("position")) || 0) }));
  else if (kind === "track") ({ error } = await supabase.from("tracks").insert({ school_id, name, level_id: str(formData.get("level_id")) }));
  else redirect("/admin/parametres?error=kind");
  if (error) redirect(`/admin/parametres?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/admin/parametres");
  redirect("/admin/parametres?created=1");
}

export async function createAssignmentAction(formData: FormData) {
  const { profile, supabase, user } = await requireProfile(["teacher"]);
  if (!profile.school_id) redirect("/enseignant/accueil?error=no_school");
  const class_subject_id = str(formData.get("class_subject_id"));
  const title = str(formData.get("title"));
  const description = str(formData.get("description")) || null;
  const instructions = str(formData.get("instructions")) || null;
  const due_at = str(formData.get("due_at")) || null;
  if (!class_subject_id || !title) redirect("/enseignant/travaux?error=missing");
  // get school/year from class_subject
  const { data: cs } = await supabase.from("class_subjects").select("id,school_id,academic_year_id,class_id").eq("id", class_subject_id).maybeSingle();
  if (!cs) redirect("/enseignant/travaux?error=not_found");
  const { error } = await supabase.from("assignments").insert({
    school_id: cs.school_id,
    class_subject_id,
    teacher_id: user.id,
    academic_year_id: cs.academic_year_id,
    title,
    description,
    instructions,
    due_at: due_at ? new Date(due_at).toISOString() : null,
    status: "published",
    published_at: new Date().toISOString(),
  });
  if (error) redirect(`/enseignant/travaux?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/enseignant/travaux");
  redirect("/enseignant/travaux?created=1");
}
