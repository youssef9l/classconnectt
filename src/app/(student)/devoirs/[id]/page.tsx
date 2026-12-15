import { requireProfile } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import { ClipboardList } from "lucide-react";
import Link from "next/link";
import { submitAssignmentAction } from "../actions";

export default async function StudentDevoirDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ submitted?: string; error?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const { supabase, user } = await requireProfile(["student"]);
  const { data: assignment } = await supabase
    .from("assignments")
    .select("id,title,description,instructions,due_at,allow_late,allow_resubmission,class_subjects(subjects(name),classes(name))")
    .eq("id", id)
    .maybeSingle<any>();
  if (!assignment) return <div className="text-sm text-ink-muted">Devoir introuvable.</div>;

  const { data: submission } = await supabase
    .from("submissions")
    .select("id,status,submitted_at,submission_files(id,file_name,storage_path,page_index)")
    .eq("assignment_id", id)
    .eq("student_id", user.id)
    .maybeSingle<any>();

  const late = assignment.due_at && new Date(assignment.due_at) < new Date();
  const canSubmit = !submission || assignment.allow_resubmission;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <Link href="/devoirs" className="text-sm font-medium text-brand hover:underline">← Mes devoirs</Link>
        <h1 className="mt-2 text-2xl font-semibold text-ink">{assignment.title}</h1>
        <p className="mt-1 text-sm text-ink-muted">{assignment.class_subjects?.subjects?.name ?? "Matière"} · {assignment.class_subjects?.classes?.name ?? "Classe"}</p>
      </div>

      {sp.submitted && <Alert variant="success">Devoir remis avec succès.</Alert>}
      {sp.error && <Alert variant="error">Erreur : {sp.error}</Alert>}

      <Card><CardContent className="p-5 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={late ? "red" : "blue"}>{late ? "Échéance dépassée" : "Publié"}</Badge>
          {assignment.due_at && <span className="text-sm text-ink-muted">Échéance : {new Date(assignment.due_at).toLocaleString("fr-FR")}</span>}
        </div>
        {assignment.description && <p className="text-sm text-ink">{assignment.description}</p>}
        {assignment.instructions && <div><p className="text-sm font-medium text-ink">Consignes</p><p className="mt-1 whitespace-pre-wrap text-sm text-ink-muted">{assignment.instructions}</p></div>}
      </CardContent></Card>

      <Card><CardContent className="p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold text-ink">Ma remise</h2>
          {submission ? <Badge tone={submission.status === "graded" ? "green" : "amber"}>{submission.status}</Badge> : <Badge>Non remis</Badge>}
        </div>

        {submission?.submission_files?.length ? (
          <div className="space-y-2">
            <p className="text-sm text-ink-muted">Fichiers envoyés :</p>
            <ul className="list-disc pl-5 text-sm text-ink-muted">
              {submission.submission_files.sort((a: any,b: any)=> (a.page_index??0)-(b.page_index??0)).map((f: any) => <li key={f.id}>{f.file_name ?? f.storage_path}</li>)}
            </ul>
          </div>
        ) : submission ? <p className="text-sm text-ink-muted">Remise enregistrée (sans fichier).</p> : null}

        {canSubmit ? (
          <form action={submitAssignmentAction} className="space-y-4">
            <input type="hidden" name="assignment_id" value={assignment.id} />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">Ajouter des photos / fichiers (max 5)</label>
              <input name="files" type="file" multiple accept="image/*,application/pdf" capture="environment" className="block w-full text-sm text-ink-muted file:mr-4 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-brand-700" />
              <p className="mt-1 text-xs text-ink-faint">Sur téléphone, tu peux prendre une photo directement.</p>
            </div>
            <Button type="submit">{submission ? "Renvoyer le travail" : "Remettre le travail"}</Button>
            {!assignment.allow_late && late && <p className="text-xs text-red-600">L’échéance est dépassée et les retards ne sont pas autorisés.</p>}
          </form>
        ) : (
          <EmptyState icon={ClipboardList} title="Remise déjà envoyée" description="La nouvelle remise est désactivée pour ce devoir." />
        )}
      </CardContent></Card>
    </div>
  );
}