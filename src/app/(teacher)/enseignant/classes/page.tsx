import { requireProfile } from "@/lib/auth/session";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { School } from "lucide-react";

export default async function TeacherClassesPage() {
  const { supabase, user } = await requireProfile(["teacher"]);
  const { data: assignments } = await supabase
    .from("teacher_assignments")
    .select("id,class_subjects(id,classes(id,name,levels(name)),subjects(id,name))")
    .eq("teacher_id", user.id)
    .limit(300);
  const byClass = new Map<string, any>();
  (assignments ?? []).forEach((a: any) => {
    const cs = a.class_subjects; const c = cs?.classes; if (!c) return;
    if (!byClass.has(c.id)) byClass.set(c.id, { ...c, subjects: [] });
    if (cs?.subjects) byClass.get(c.id).subjects.push(cs.subjects.name);
  });
  const classes = Array.from(byClass.values());
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-semibold text-ink">Mes classes</h1><p className="mt-1 text-sm text-ink-muted">Uniquement les classes qui vous sont affectées.</p></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {classes.length ? classes.map((c: any) => (
          <Link key={c.id} href={`/enseignant/classes/${c.id}`}><Card className="h-full hover:bg-surface-subtle/40"><CardContent className="p-5"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand"><School size={20} /></div><div><p className="font-semibold text-ink">{c.name}</p><p className="text-xs text-ink-muted">{c.levels?.name ?? "Classe"}</p></div></div><p className="mt-3 text-sm text-ink-muted">{c.subjects.length ? c.subjects.join(", ") : "Matières à configurer"}</p></CardContent></Card></Link>
        )) : <p className="text-sm text-ink-muted">Aucune affectation trouvée.</p>}
      </div>
    </div>
  );
}
