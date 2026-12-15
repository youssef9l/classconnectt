import { requireProfile } from "@/lib/auth/session";
import { listStructure } from "@/lib/data/admin";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function createAssignmentAction(formData: FormData) {
  "use server";
  const { profile, supabase, user } = await requireProfile(["school_admin", "platform_admin"]);
  if (!profile.school_id) redirect("/admin/affectations?error=no_school");
  const class_id = String(formData.get("class_id") || "");
  const subject_id = String(formData.get("subject_id") || "");
  const teacher_id = String(formData.get("teacher_id") || "");
  const class_subject_id_existing = String(formData.get("class_subject_id") || "");
  const { data: cls } = await supabase.from("classes").select("id,school_id,academic_year_id").eq("id", class_id).maybeSingle();
  if (!cls) redirect("/admin/affectations?error=class");
  let classSubjectId = class_subject_id_existing;
  if (!classSubjectId) {
    const { data: cs, error: csErr } = await supabase.from("class_subjects").insert({ school_id: cls.school_id, class_id, subject_id, academic_year_id: cls.academic_year_id }).select("id").maybeSingle();
    if (csErr || !cs) redirect(`/admin/affectations?error=${encodeURIComponent(csErr?.message || "class_subject")}`);
    classSubjectId = cs.id;
  }
  const { error } = await supabase.from("teacher_assignments").insert({ school_id: cls.school_id, teacher_id, class_subject_id: classSubjectId, academic_year_id: cls.academic_year_id });
  if (error) redirect(`/admin/affectations?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/admin/affectations");
  redirect("/admin/affectations?created=1");
}

async function linkSubjectToClassAction(formData: FormData) {
  "use server";
  const { profile, supabase } = await requireProfile(["school_admin", "platform_admin"]);
  if (!profile.school_id) redirect("/admin/affectations?error=no_school");
  const class_id = String(formData.get("class_id") || "");
  const subject_id = String(formData.get("subject_id") || "");
  const { data: cls } = await supabase.from("classes").select("id,school_id,academic_year_id").eq("id", class_id).maybeSingle();
  if (!cls) redirect("/admin/affectations?error=class");
  const { error } = await supabase.from("class_subjects").insert({ school_id: cls.school_id, class_id, subject_id, academic_year_id: cls.academic_year_id });
  if (error) redirect(`/admin/affectations?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/admin/affectations");
  redirect("/admin/affectations?created=1");
}

export default async function AffectationsPage({ searchParams }: { searchParams: Promise<{ created?: string; error?: string }> }) {
  const { profile, supabase } = await requireProfile(["school_admin", "platform_admin"]);
  if (!profile.school_id) return <div className="text-sm text-ink-muted">Aucun établissement rattaché.</div>;
  const schoolId = profile.school_id;
  const [{ data: classes }, { data: subjects }, { data: teachers }, { data: assignments }] = await Promise.all([
    supabase.from("classes").select("id,name").eq("school_id", schoolId).eq("is_archived", false).order("name"),
    supabase.from("subjects").select("id,name").eq("school_id", schoolId).eq("is_active", true).order("name"),
    supabase.from("profiles").select("id,display_name,teacher_profiles(first_name,last_name)").eq("school_id", schoolId).eq("role", "teacher").order("created_at", { ascending: false }),
    supabase.from("teacher_assignments").select("id,teacher_id,class_subjects(id,classes(name),subjects(name)),profiles:teacher_id(display_name)").eq("school_id", schoolId).limit(200),
  ]);
  const params = await searchParams;
  return (
    <div className="space-y-6">
      <PageHeader title="Affectations" description="Rattachez les matières aux classes et affectez les professeurs." />
      {params.created && <Alert variant="success">Affectation enregistrée.</Alert>}
      {params.error && <Alert variant="error">Erreur: {params.error}</Alert>}

      <div className="grid gap-6 xl:grid-cols-2">
        <Card><CardContent className="p-5 space-y-4">
          <h2 className="font-semibold text-ink">1) Rattacher une matière à une classe</h2>
          <form action={linkSubjectToClassAction} className="space-y-3">
            <Select name="class_id" label="Classe" required defaultValue=""><option value="" disabled>Choisir…</option>{(classes ?? []).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
            <Select name="subject_id" label="Matière" required defaultValue=""><option value="" disabled>Choisir…</option>{(subjects ?? []).map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>
            <Button type="submit">Rattacher la matière</Button>
          </form>
        </CardContent></Card>

        <Card><CardContent className="p-5 space-y-4">
          <h2 className="font-semibold text-ink">2) Affecter un professeur</h2>
          <form action={createAssignmentAction} className="space-y-3">
            <Select name="class_id" label="Classe" required defaultValue=""><option value="" disabled>Choisir…</option>{(classes ?? []).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
            <Select name="subject_id" label="Matière" required defaultValue=""><option value="" disabled>Choisir…</option>{(subjects ?? []).map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>
            <Select name="teacher_id" label="Professeur" required defaultValue=""><option value="" disabled>Choisir…</option>{(teachers ?? []).map((t: any) => { const tp = Array.isArray(t.teacher_profiles) ? t.teacher_profiles[0] : t.teacher_profiles; const name = tp ? `${tp.last_name} ${tp.first_name}` : (t.display_name ?? t.id); return <option key={t.id} value={t.id}>{name}</option>; })}</Select>
            <Button type="submit">Affecter le professeur</Button>
          </form>
          <p className="text-xs text-ink-muted">La matière est rattachée automatiquement à la classe si nécessaire.</p>
        </CardContent></Card>
      </div>

      <Card><CardContent className="p-5">
        <h2 className="font-semibold text-ink">Affectations existantes</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead><tr className="text-left text-xs uppercase tracking-wide text-ink-muted"><th className="px-3 py-2">Classe</th><th className="px-3 py-2">Matière</th><th className="px-3 py-2">Professeur</th></tr></thead>
            <tbody className="divide-y divide-surface-border">
              {(assignments ?? []).map((a: any) => (
                <tr key={a.id}><td className="px-3 py-2">{a.class_subjects?.classes?.name ?? "—"}</td><td className="px-3 py-2">{a.class_subjects?.subjects?.name ?? "—"}</td><td className="px-3 py-2">{a.profiles?.display_name ?? "—"}</td></tr>
              ))}
              {!(assignments ?? []).length && <tr><td className="px-3 py-4 text-ink-muted" colSpan={3}>Aucune affectation pour le moment.</td></tr>}
            </tbody>
          </table>
        </div>
      </CardContent></Card>
    </div>
  );
}
