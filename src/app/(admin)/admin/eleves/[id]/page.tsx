import { requireProfile } from "@/lib/auth/session";
import { listClasses } from "@/lib/data/admin";
import { enrollStudentAction } from "../actions";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import Link from "next/link";

export default async function EleveDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const { profile, supabase } = await requireProfile(["school_admin", "platform_admin"]);
  if (!profile.school_id) return <div className="text-sm text-ink-muted">Aucun établissement rattaché.</div>;

  const [{ data: student }, { data: enrollment }, { data: classes }] = await Promise.all([
    supabase.from("profiles").select("id,display_name,status,student_profiles(first_name,last_name,student_number)").eq("id", id).eq("school_id", profile.school_id).maybeSingle(),
    supabase.from("enrollments").select("id,status,class_id,classes(name)").eq("student_id", id).eq("status", "active").maybeSingle(),
    listClasses(profile.school_id),
  ]);

  if (!student) return <div className="text-sm text-ink-muted">Élève introuvable.</div>;
  const st: any = student;
  const spv = Array.isArray(st.student_profiles) ? st.student_profiles[0] : st.student_profiles;
  const name = spv ? `${spv.last_name} ${spv.first_name}` : (st.display_name ?? "Élève");
  const enr: any = enrollment;

  return (
    <div className="space-y-6">
      <PageHeader title={name} description={spv?.student_number ? `Identifiant : ${spv.student_number}` : "Fiche élève"} action={<Link href="/admin/eleves" className="text-sm font-medium text-brand hover:underline">← Retour</Link>} />
      {sp.saved && <Alert variant="success">Enregistré.</Alert>}
      {sp.error && <Alert variant="error">Erreur : {sp.error}</Alert>}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card><CardContent className="p-5 space-y-3">
          <h2 className="font-semibold text-ink">Informations</h2>
          <div className="text-sm"><span className="text-ink-muted">Nom affiché :</span> <span className="text-ink">{st.display_name ?? "—"}</span></div>
          <div className="text-sm"><span className="text-ink-muted">Statut :</span> {st.status === "active" ? <Badge tone="green">Actif</Badge> : <Badge tone="amber">{st.status}</Badge>}</div>
          <div className="text-sm"><span className="text-ink-muted">Classe actuelle :</span> <span className="font-medium text-ink">{enr?.classes?.name ?? "Non inscrit"}</span></div>
        </CardContent></Card>

        <Card><CardContent className="p-5">
          <h2 className="font-semibold text-ink">Inscrire / changer de classe</h2>
          <p className="mt-1 text-sm text-ink-muted">L’inscription active est unique par année scolaire (mise à jour automatique).</p>
          <form action={enrollStudentAction} className="mt-4 space-y-3">
            <input type="hidden" name="student_id" value={id} />
            <Select name="class_id" label="Classe" required defaultValue={enr?.class_id ?? ""}>
              <option value="" disabled>Choisir une classe…</option>
              {(classes ?? []).filter((c: any) => !c.is_archived).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
            <Button type="submit">Enregistrer l’inscription</Button>
          </form>
        </CardContent></Card>
      </div>
    </div>
  );
}