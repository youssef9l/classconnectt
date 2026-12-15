import { requireProfile } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { TableWrap, Th, Td } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { Users } from "lucide-react";
import Link from "next/link";

export default async function TeacherClassDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireProfile(["teacher"]);
  const { data: cls } = await supabase.from("classes").select("id,name,levels(name),tracks(name)").eq("id", id).maybeSingle();
  const { data: enrollments } = await supabase
    .from("enrollments")
    .select("id,status,student_profiles:student_id(first_name,last_name,student_number)")
    .eq("class_id", id)
    .eq("status", "active")
    .limit(500);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/enseignant/classes" className="text-sm font-medium text-brand hover:underline">← Mes classes</Link>
        <h1 className="mt-2 text-2xl font-semibold text-ink">{(cls as any)?.name ?? "Classe"}</h1>
        <p className="mt-1 text-sm text-ink-muted">{(cls as any)?.levels?.name ?? ""}{(cls as any)?.tracks?.name ? ` · ${(cls as any).tracks.name}` : ""}</p>
      </div>
      <Card><CardContent className="p-5">
        <h2 className="font-semibold text-ink">Élèves inscrits</h2>
        <p className="mt-1 text-sm text-ink-muted">Liste limitée aux élèves de cette classe (accès autorisé par affectation).</p>
        <div className="mt-4">
          {(enrollments ?? []).length ? (
            <TableWrap>
              <thead className="bg-surface-subtle/70"><tr><Th>Nom</Th><Th>Identifiant</Th></tr></thead>
              <tbody className="divide-y divide-surface-border">
                {(enrollments ?? []).map((e: any) => {
                  const sp = Array.isArray(e.student_profiles) ? e.student_profiles[0] : e.student_profiles;
                  return <tr key={e.id}><Td className="font-medium">{sp ? `${sp.last_name} ${sp.first_name}` : "—"}</Td><Td>{sp?.student_number ?? "—"}</Td></tr>;
                })}
              </tbody>
            </TableWrap>
          ) : <EmptyState icon={Users} title="Aucun élève inscrit" description="Les élèves apparaîtront ici après inscription dans cette classe." />}
        </div>
      </CardContent></Card>
    </div>
  );
}