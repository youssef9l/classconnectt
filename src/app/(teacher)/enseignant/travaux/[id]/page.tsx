import { requireProfile } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { gradeSubmissionAction } from "../actions";

export default async function TeacherTravailDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const { supabase } = await requireProfile(["teacher"]);
  const { data: assignment } = await supabase
    .from("assignments")
    .select("id,title,due_at,status,class_subjects(classes(name),subjects(name))")
    .eq("id", id)
    .maybeSingle<any>();
  if (!assignment) return <div className="text-sm text-ink-muted">Devoir introuvable.</div>;

  const { data: submissions } = await supabase
    .from("submissions")
    .select("id,status,submitted_at,student_id,profiles:student_id(display_name),submission_files(id,file_name,storage_path),submission_feedback(comment,grade)")
    .eq("assignment_id", id)
    .order("submitted_at", { ascending: false })
    .limit(200);

  // signed URLs (best effort)
  const fileRows = (submissions ?? []).flatMap((s: any) => (s.submission_files ?? []).map((f: any) => ({ ...f, submission_id: s.id })));
  const signedMap = new Map<string, string>();
  for (const f of fileRows.slice(0, 50)) {
    const { data } = await supabase.storage.from("submissions").createSignedUrl(f.storage_path, 60 * 30);
    if (data?.signedUrl) signedMap.set(f.id, data.signedUrl);
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href="/enseignant/travaux" className="text-sm font-medium text-brand hover:underline">← Travaux</Link>
        <h1 className="mt-2 text-2xl font-semibold text-ink">{assignment.title}</h1>
        <p className="mt-1 text-sm text-ink-muted">{assignment.class_subjects?.classes?.name} — {assignment.class_subjects?.subjects?.name}</p>
        <p className="mt-1 text-xs text-ink-faint">{assignment.due_at ? `Échéance : ${new Date(assignment.due_at).toLocaleString("fr-FR")}` : "Sans échéance"}</p>
      </div>

      {sp.saved && <Alert variant="success">Correction enregistrée.</Alert>}
      {sp.error && <Alert variant="error">Erreur : {sp.error}</Alert>}

      <Card><CardContent className="p-5">
        <h2 className="font-semibold text-ink">Remises des élèves</h2>
        <div className="mt-4 space-y-4">
          {(submissions ?? []).length ? (submissions ?? []).map((s: any) => {
            const fb = Array.isArray(s.submission_feedback) ? s.submission_feedback[0] : s.submission_feedback;
            return (
              <div key={s.id} className="rounded-xl border border-surface-border p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-medium text-ink">{s.profiles?.display_name ?? s.student_id}</p>
                    <p className="text-xs text-ink-muted">Remis le {s.submitted_at ? new Date(s.submitted_at).toLocaleString("fr-FR") : "—"}</p>
                  </div>
                  <Badge tone={s.status === "graded" ? "green" : s.status === "late" ? "red" : "amber"}>{s.status}</Badge>
                </div>

                <div className="mt-3 space-y-1">
                  {(s.submission_files ?? []).length ? (s.submission_files ?? []).map((f: any) => (
                    <div key={f.id} className="text-sm">
                      {signedMap.get(f.id) ? <a className="text-brand hover:underline" href={signedMap.get(f.id)} target="_blank" rel="noreferrer">{f.file_name ?? "Fichier"}</a> : <span className="text-ink-muted">{f.file_name ?? "Fichier"}</span>}
                    </div>
                  )) : <p className="text-sm text-ink-muted">Aucun fichier joint.</p>}
                </div>

                <form action={gradeSubmissionAction} className="mt-4 grid gap-3 sm:grid-cols-3">
                  <input type="hidden" name="submission_id" value={s.id} />
                  <input type="hidden" name="assignment_id" value={assignment.id} />
                  <Input name="grade" label="Note /20" type="number" min={0} max={20} step={0.5} defaultValue={fb?.grade ?? ""} />
                  <div className="sm:col-span-2">
                    <Textarea name="comment" label="Commentaire" defaultValue={fb?.comment ?? ""} placeholder="Feedback pour l’élève..." />
                  </div>
                  <div className="sm:col-span-3 flex items-center gap-3">
                    <input type="hidden" name="status" value="graded" />
                    <Button type="submit">Enregistrer la correction</Button>
                  </div>
                </form>
              </div>
            );
          }) : <EmptyState icon={ClipboardList} title="Aucune remise" description="Les remises des élèves apparaîtront ici." />}
        </div>
      </CardContent></Card>
    </div>
  );
}