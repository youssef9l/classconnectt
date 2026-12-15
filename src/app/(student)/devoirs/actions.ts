"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth/session";

export async function submitAssignmentAction(formData: FormData) {
  const { profile, supabase, user } = await requireProfile(["student"]);
  if (!profile.school_id) redirect("/devoirs?error=no_school");

  const assignment_id = String(formData.get("assignment_id") || "");
  if (!assignment_id) redirect("/devoirs?error=missing");

  const { data: assignment } = await supabase
    .from("assignments")
    .select("id,school_id,class_subject_id,due_at,allow_late,allow_resubmission,class_subjects(class_id)")
    .eq("id", assignment_id)
    .maybeSingle<any>();
  if (!assignment) redirect("/devoirs?error=not_found");

  const classId = assignment.class_subjects?.class_id;
  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("id")
    .eq("student_id", user.id)
    .eq("class_id", classId)
    .eq("status", "active")
    .maybeSingle();
  if (!enrollment) redirect(`/devoirs/${assignment_id}?error=not_enrolled`);

  const now = new Date();
  const due = assignment.due_at ? new Date(assignment.due_at) : null;
  const isLate = !!(due && now > due);
  if (isLate && !assignment.allow_late) redirect(`/devoirs/${assignment_id}?error=late`);

  const { data: existing } = await supabase
    .from("submissions")
    .select("id")
    .eq("assignment_id", assignment_id)
    .eq("student_id", user.id)
    .maybeSingle();

  if (existing && !assignment.allow_resubmission) redirect(`/devoirs/${assignment_id}?error=already`);

  let submissionId = existing?.id as string | undefined;
  if (!submissionId) {
    const { data: created, error: cErr } = await supabase
      .from("submissions")
      .insert({
        school_id: assignment.school_id,
        assignment_id,
        student_id: user.id,
        status: isLate ? "late" : "received",
        submitted_at: now.toISOString(),
      })
      .select("id")
      .maybeSingle();
    if (cErr || !created) redirect(`/devoirs/${assignment_id}?error=${encodeURIComponent(cErr?.message || "submit")}`);
    submissionId = created.id;
  } else {
    await supabase.from("submissions").update({ status: isLate ? "late" : "received", submitted_at: now.toISOString() }).eq("id", submissionId);
  }

  // handle up to 5 photo/file uploads
  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0).slice(0, 5);
  let index = 0;
  for (const file of files) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${assignment.school_id}/${classId}/${assignment_id}/${user.id}/${Date.now()}-${index}-${safeName}`;
    const { error: upErr } = await supabase.storage.from("submissions").upload(path, file, { upsert: false, contentType: file.type || undefined });
    if (upErr) redirect(`/devoirs/${assignment_id}?error=${encodeURIComponent(upErr.message)}`);
    const { error: dbErr } = await supabase.from("submission_files").insert({
      school_id: assignment.school_id,
      submission_id: submissionId,
      storage_path: path,
      file_name: file.name,
      mime_type: file.type || null,
      size_bytes: file.size,
      page_index: index,
    });
    if (dbErr) redirect(`/devoirs/${assignment_id}?error=${encodeURIComponent(dbErr.message)}`);
    index += 1;
  }

  revalidatePath("/devoirs");
  revalidatePath(`/devoirs/${assignment_id}`);
  revalidatePath("/enseignant/travaux");
  redirect(`/devoirs/${assignment_id}?submitted=1`);
}