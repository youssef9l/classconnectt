"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth/session";

export async function enrollStudentAction(formData: FormData) {
  const { profile, supabase } = await requireProfile(["school_admin", "platform_admin"]);
  if (!profile.school_id) redirect("/admin/eleves?error=no_school");
  const student_id = String(formData.get("student_id") || "");
  const class_id = String(formData.get("class_id") || "");
  if (!student_id || !class_id) redirect("/admin/eleves?error=missing");

  const { data: cls } = await supabase
    .from("classes")
    .select("id,school_id,academic_year_id")
    .eq("id", class_id)
    .maybeSingle();
  if (!cls || cls.school_id !== profile.school_id) redirect(`/admin/eleves/${student_id}?error=class`);

  const { error } = await supabase.from("enrollments").upsert({
    school_id: cls.school_id,
    student_id,
    class_id,
    academic_year_id: cls.academic_year_id,
    status: "active",
  }, { onConflict: "student_id,academic_year_id" });

  if (error) redirect(`/admin/eleves/${student_id}?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/admin/eleves");
  revalidatePath(`/admin/eleves/${student_id}`);
  redirect(`/admin/eleves/${student_id}?saved=1`);
}

export async function unenrollStudentAction(formData: FormData) {
  const { profile, supabase } = await requireProfile(["school_admin", "platform_admin"]);
  if (!profile.school_id) redirect("/admin/eleves?error=no_school");
  const enrollment_id = String(formData.get("enrollment_id") || "");
  const student_id = String(formData.get("student_id") || "");
  if (!enrollment_id) redirect("/admin/eleves?error=missing");
  const { error } = await supabase.from("enrollments").update({ status: "withdrawn" }).eq("id", enrollment_id);
  if (error) redirect(`/admin/eleves/${student_id}?error=${encodeURIComponent(error.message)}`);
  revalidatePath(`/admin/eleves/${student_id}`);
  revalidatePath("/admin/eleves");
  redirect(`/admin/eleves/${student_id}?saved=1`);
}