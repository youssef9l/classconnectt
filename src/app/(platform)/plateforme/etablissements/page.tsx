import { requireProfile } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { TableWrap, Th, Td } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { Building2 } from "lucide-react";

export default async function EtablissementsPage() {
  const { supabase } = await requireProfile(["platform_admin"]);
  const { data: schools } = await supabase.from("schools").select("id,name,slug,city,status,created_at").order("created_at", { ascending: false }).limit(200);
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-semibold text-ink">Établissements</h1><p className="mt-1 text-sm text-ink-muted">Gestion multi-tenant des écoles (création via SQL/bootstrap en MVP).</p></div>
      {(schools ?? []).length ? (
        <TableWrap>
          <thead className="bg-surface-subtle/70"><tr><Th>Nom</Th><Th>Slug</Th><Th>Ville</Th><Th>Statut</Th></tr></thead>
          <tbody className="divide-y divide-surface-border">
            {(schools ?? []).map((s: any) => (
              <tr key={s.id}><Td className="font-medium">{s.name}</Td><Td>{s.slug}</Td><Td>{s.city ?? "—"}</Td><Td>{s.status}</Td></tr>
            ))}
          </tbody>
        </TableWrap>
      ) : <EmptyState icon={Building2} title="Aucun établissement" description="Créez le premier établissement via Supabase (voir docs/installation.md)." />}
      <Card><CardContent className="p-5 text-sm text-ink-muted">Pour créer un établissement : insérez une ligne dans <code>public.schools</code> puis rattachez un <code>school_admin</code> (voir <code>docs/installation.md</code>).</CardContent></Card>
    </div>
  );
}