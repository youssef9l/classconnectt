import { requireProfile } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { BookOpen } from "lucide-react";

export default async function StudentMatieresPage() {
  const { supabase, user } = await requireProfile(["student"]);
  const { data: enrollment } = await supabase.from("enrollments").select("class_id").eq("student_id", user.id).eq("status", "active").maybeSingle();
  let subjects: any[] = [];
  if (enrollment?.class_id) {
    const { data } = await supabase
      .from("class_subjects")
      .select("id,subjects(name,code),teacher_assignments(profiles:teacher_id(display_name))")
      .eq("class_id", enrollment.class_id);
    subjects = data ?? [];
  }
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-semibold text-ink">Mes matières</h1><p className="mt-1 text-sm text-ink-muted">Les matières de votre classe.</p></div>
      {subjects.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {subjects.map((s: any) => {
            const teacher = s.teacher_assignments?.[0]?.profiles?.display_name;
            return (
              <Card key={s.id}><CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{s.subjects?.name ?? "Matière"}</p>
                    <p className="mt-1 text-sm text-ink-muted">{teacher ? `Prof. ${teacher}` : "Professeur à affecter"}</p>
                  </div>
                  <span className="rounded-lg bg-brand-50 px-2 py-1 text-xs font-medium text-brand-700">{s.subjects?.code ?? "—"}</span>
                </div>
              </CardContent></Card>
            );
          })}
        </div>
      ) : <EmptyState icon={BookOpen} title="Aucune matière" description="Vos matières apparaîtront quand l’administration aura configuré votre classe." />}
    </div>
  );
}
