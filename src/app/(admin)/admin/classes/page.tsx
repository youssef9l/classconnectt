import Link from "next/link";
import { requireProfile } from "@/lib/auth/session";
import { listClasses } from "@/lib/data/admin";
import { PageHeader } from "@/components/ui/page-header";
import { TableWrap, Th, Td } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { School } from "lucide-react";

export default async function ClassesPage() {
  const { profile } = await requireProfile(["school_admin", "platform_admin"]);
  if (!profile.school_id) return <div className="text-sm text-ink-muted">Aucun établissement rattaché.</div>;
  const { data: classes, error } = await listClasses(profile.school_id);

  return (
    <div>
      <PageHeader
        title="Classes"
        description="Créez et gérez les classes de l’établissement. Aucune limite de nombre."
        action={<Link href="/admin/classes/nouvelle" className="inline-flex h-10 items-center rounded-lg bg-brand px-4 text-sm font-medium text-white hover:bg-brand-700">Nouvelle classe</Link>}
      />
      {error && <p className="mb-4 text-sm text-red-600">Erreur de chargement: {error.message}</p>}
      {!classes?.length ? (
        <EmptyState icon={School} title="Aucune classe" description="Créez votre première classe pour commencer à organiser les élèves et les matières." action={<Link href="/admin/classes/nouvelle" className="inline-flex h-10 items-center rounded-lg bg-brand px-4 text-sm font-medium text-white hover:bg-brand-700">Créer une classe</Link>} />
      ) : (
        <TableWrap>
          <thead className="bg-surface-subtle/70">
            <tr>
              <Th>Classe</Th><Th>Niveau</Th><Th>Filière</Th><Th>Année</Th><Th>Campus</Th><Th>Statut</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {classes.map((c: any) => (
              <tr key={c.id} className="hover:bg-surface-subtle/40">
                <Td className="font-medium">{c.name}</Td>
                <Td>{c.levels?.name ?? "—"}</Td>
                <Td>{c.tracks?.name ?? "—"}</Td>
                <Td>{c.academic_years?.name ?? "—"}</Td>
                <Td>{c.campuses?.name ?? "—"}</Td>
                <Td>{c.is_archived ? <Badge tone="amber">Archivée</Badge> : <Badge tone="green">Active</Badge>}</Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}
    </div>
  );
}
