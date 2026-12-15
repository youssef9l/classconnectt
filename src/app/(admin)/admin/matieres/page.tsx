import { requireProfile } from "@/lib/auth/session";
import { listSubjects } from "@/lib/data/admin";
import { createSubjectAction } from "../actions";
import { PageHeader } from "@/components/ui/page-header";
import { TableWrap, Th, Td } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { BookCopy } from "lucide-react";

export default async function MatieresAdminPage({ searchParams }: { searchParams: Promise<{ created?: string; error?: string }> }) {
  const { profile } = await requireProfile(["school_admin", "platform_admin"]);
  if (!profile.school_id) return <div className="text-sm text-ink-muted">Aucun établissement rattaché.</div>;
  const { data: subjects } = await listSubjects(profile.school_id);
  const params = await searchParams;
  return (
    <div className="space-y-6">
      <PageHeader title="Matières" description="Référentiel des matières de l’établissement." />
      {params.created && <p className="text-sm text-green-700">Matière créée.</p>}
      {params.error && <p className="text-sm text-red-600">Erreur: {params.error}</p>}
      <Card>
        <CardContent className="p-5">
          <h2 className="text-base font-semibold text-ink">Ajouter une matière</h2>
          <form action={createSubjectAction} className="mt-4 grid gap-3 sm:grid-cols-3">
            <Input label="Nom" name="name" required placeholder="Ex. Mathématiques" />
            <Input label="Code (optionnel)" name="code" placeholder="MATH" />
            <div className="flex items-end"><Button type="submit" className="w-full">Ajouter</Button></div>
          </form>
        </CardContent>
      </Card>
      {!subjects?.length ? (
        <EmptyState icon={BookCopy} title="Aucune matière" description="Ajoutez les matières enseignées (Maths, Physique, SVT, Français, etc.)." />
      ) : (
        <TableWrap>
          <thead className="bg-surface-subtle/70"><tr><Th>Nom</Th><Th>Code</Th><Th>Statut</Th></tr></thead>
          <tbody className="divide-y divide-surface-border">
            {subjects.map((s: any) => (
              <tr key={s.id} className="hover:bg-surface-subtle/40">
                <Td className="font-medium">{s.name}</Td>
                <Td>{s.code ?? "—"}</Td>
                <Td>{s.is_active ? <Badge tone="green">Active</Badge> : <Badge tone="amber">Inactive</Badge>}</Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}
    </div>
  );
}
