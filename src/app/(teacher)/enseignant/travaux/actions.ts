"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth/session";

export async function gradeSubmissionAction(formData: FormData) {
  const { profile, supabase, user } = await requireProfile(["teacher"]);
  if (!profile.school_id) redirect("/enseignant/travaux?error=no_school");
  const submission_id = String(formData.get("submission_id") || "");
  const assignment_id = String(formData.get("assignment_id") || "");
  const status = String(formData.get("status") || "graded");
  const comment = String(formData.get("comment") || "").trim() || null;
  const gradeRaw = String(formData.get("grade") || "").trim();
  const grade = gradeRaw === "" ? null : Number(gradeRaw);
  if (!submission_id || !assignment_id) redirect("/enseignant/travaux?error=missing");

  const { data: sub } = await supabase.from("submissions").select("id,school_id").eq("id", submission_id).maybeSingle();
  if (!sub) redirect(`/enseignant/travaux/${assignment_id}?error=not_found`);

  const { error: uErr } = await supabase.from("submissions").update({ status }).eq("id", submission_id);
  if (uErr) redirect(`/enseignant/travaux/${assignment_id}?error=${encodeURIComponent(uErr.message)}`);

  // Upsert feedback (unique per submission)
  const { data: existing } = await supabase.from("submission_feedback").select("id").eq("submission_id", submission_id).maybeSingle();
  const payload: any = {
    school_id: sub.school_id,
    submission_id,
    teacher_id: user.id,
    comment,
    grade: Number.isFinite(grade as number) ? grade : null,
    published_at: new Date().toISOString(),
  };
  const { error: fErr } = existing
    ? await supabase.from("submission_feedback").update(payload).eq("id", existing.id)
    : await supabase.from("submission_feedback").insert(payload);
  if (fErr) redirect(`/enseignant/travaux/${assignment_id}?error=${encodeURIComponent(fErr.message)}`);

  revalidatePath(`/enseignant/travaux/${assignment_id}`);
  revalidatePath("/enseignant/travaux");
  redirect(`/enseignant/travaux/${assignment_id}?saved=1`);
}