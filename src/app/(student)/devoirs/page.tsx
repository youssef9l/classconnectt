import { requireProfile } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ClipboardList } from "lucide-react";

export default async function StudentDevoirsPage() {
  const { supabase } = await requireProfile(["student"]);
  const { data: assignments } = await supabase
    .from("assignments")
    .select("id,title,description,due_at,status,class_subjects(subjects(name),classes(name))")
    .eq("status", "published")
    .order("due_at", { ascending: true })
    .limit(100);

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-semibold text-ink">Mes devoirs</h1><p className="mt-1 text-sm text-ink-muted">Devoirs publiés par vos professeurs.</p></div>
      {(assignments ?? []).length ? (
        <div className="space-y-3">
          {(assignments ?? []).map((a: any) => {
            const late = a.due_at && new Date(a.due_at) < new Date();
            return (
              <Card key={a.id}><CardContent className="p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <a href={`/devoirs/${a.id}`} className="font-semibold text-ink hover:underline">{a.title}</a>
                      <Badge tone={late ? "red" : "blue"}>{late ? "En retard" : "Publié"}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-ink-muted">{a.class_subjects?.subjects?.name ?? "Matière"} · {a.class_subjects?.classes?.name ?? "Classe"}</p>
                    {a.description && <p className="mt-2 text-sm text-ink-muted">{a.description}</p>}
                  </div>
                  <div className="text-sm text-ink-muted">{a.due_at ? `Échéance : ${new Date(a.due_at).toLocaleString("fr-FR")}` : "Sans échéance"}</div>
                </div>
              </CardContent></Card>
            );
          })}
        </div>
      ) : <EmptyState icon={ClipboardList} title="Aucun devoir publié" description="Quand un professeur publiera un devoir, il apparaîtra ici." />}
    </div>
  );
}
