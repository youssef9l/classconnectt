import { requireProfile } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Star } from "lucide-react";

export default async function StudentNotesPage() {
  const { supabase, user } = await requireProfile(["student"]);
  const { data: grades } = await supabase
    .from("grades")
    .select("id,value,max_value,coefficient,comment,is_published,created_at,subjects(name),grade_periods(name)")
    .eq("student_id", user.id)
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-semibold text-ink">Mes notes</h1><p className="mt-1 text-sm text-ink-muted">Seules vos notes publiées sont affichées.</p></div>
      {(grades ?? []).length ? (
        <div className="overflow-x-auto rounded-2xl border border-surface-border bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-surface-subtle/70"><tr className="text-left text-xs uppercase tracking-wide text-ink-muted"><th className="px-4 py-3">Matière</th><th className="px-4 py-3">Période</th><th className="px-4 py-3">Note</th><th className="px-4 py-3">Coef.</th><th className="px-4 py-3">Commentaire</th></tr></thead>
            <tbody className="divide-y divide-surface-border">
              {(grades ?? []).map((g: any) => (
                <tr key={g.id}>
                  <td className="px-4 py-3 font-medium text-ink">{g.subjects?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-ink-muted">{g.grade_periods?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-ink"><span className="font-semibold">{g.value}</span> / {g.max_value}</td>
                  <td className="px-4 py-3 text-ink-muted">{g.coefficient}</td>
                  <td className="px-4 py-3 text-ink-muted">{g.comment ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState icon={Star} title="Aucune note publiée" description="Vos notes apparaîtront ici lorsqu’elles seront publiées par vos professeurs." />}
    </div>
  );
}
