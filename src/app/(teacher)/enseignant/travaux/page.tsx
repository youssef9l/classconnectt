import { requireProfile } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function createAssignmentAction(formData: FormData) {
  "use server";
  const { profile, supabase, user } = await requireProfile(["teacher"]);
  if (!profile.school_id) redirect("/enseignant/travaux?error=no_school");
  const class_subject_id = String(formData.get("class_subject_id") || "");
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim() || null;
  const instructions = String(formData.get("instructions") || "").trim() || null;
  const due_at = String(formData.get("due_at") || "");
  if (!class_subject_id || !title) redirect("/enseignant/travaux?error=missing");
  const { data: cs } = await supabase.from("class_subjects").select("id,school_id,academic_year_id").eq("id", class_subject_id).maybeSingle();
  if (!cs) redirect("/enseignant/travaux?error=forbidden");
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

export default async function TeacherTravauxPage({ searchParams }: { searchParams: Promise<{ created?: string; error?: string }> }) {
  const { supabase, user } = await requireProfile(["teacher"]);
  const { data: myClassSubjects } = await supabase
    .from("teacher_assignments")
    .select("class_subject_id,class_subjects(id,classes(name),subjects(name))")
    .eq("teacher_id", user.id)
    .limit(300);
  const options = (myClassSubjects ?? []).map((a: any) => a.class_subjects).filter(Boolean);
  const { data: assignments } = await supabase
    .from("assignments")
    .select("id,title,status,due_at,created_at,class_subjects(classes(name),subjects(name)),submissions(id,status)")
    .eq("teacher_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100);
  const params = await searchParams;
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-semibold text-ink">Travaux & devoirs</h1><p className="mt-1 text-sm text-ink-muted">Publiez des devoirs et suivez les remises.</p></div>
      {params.created && <Alert variant="success">Devoir publié.</Alert>}
      {params.error && <Alert variant="error">Erreur: {params.error}</Alert>}
      <Card><CardContent className="p-5">
        <h2 className="font-semibold text-ink">Publier un devoir</h2>
        <form action={createAssignmentAction} className="mt-4 grid gap-4">
          <Select name="class_subject_id" label="Classe / Matière" required defaultValue="">
            <option value="" disabled>Choisir…</option>
            {options.map((cs: any) => <option key={cs.id} value={cs.id}>{cs.classes?.name} — {cs.subjects?.name}</option>)}
          </Select>
          <Input name="title" label="Titre" required placeholder="Ex. Exercices chapitre 3" />
          <Textarea name="description" label="Description / consignes" placeholder="Instructions pour les élèves..." />
          <Input name="due_at" label="Date limite (optionnel)" type="datetime-local" />
          <div><Button type="submit">Publier le devoir</Button></div>
        </form>
      </CardContent></Card>

      <div className="space-y-3">
        <h2 className="font-semibold text-ink">Devoirs publiés</h2>
        {(assignments ?? []).length ? (assignments ?? []).map((a: any) => (
          <Card key={a.id}><CardContent className="p-5 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-2"><a href={`/enseignant/travaux/${a.id}`} className="font-medium text-ink hover:underline">{a.title}</a><Badge tone={a.status === "published" ? "green" : "amber"}>{a.status}</Badge></div>
              <p className="text-sm text-ink-muted">{a.class_subjects?.classes?.name} — {a.class_subjects?.subjects?.name}</p>
              <p className="mt-1 text-xs text-ink-faint">{a.due_at ? `Échéance: ${new Date(a.due_at).toLocaleString("fr-FR")}` : "Sans échéance"} · {(a.submissions ?? []).length} remise(s)</p>
            </div>
          </CardContent></Card>
        )) : <p className="text-sm text-ink-muted">Aucun devoir publié.</p>}
      </div>
    </div>
  );
}
