import { requireProfile } from "@/lib/auth/session";
import { listStudents, listStructure } from "@/lib/data/admin";
import { createInvitationAction } from "../actions";
import { PageHeader } from "@/components/ui/page-header";
import { TableWrap, Th, Td } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { GraduationCap } from "lucide-react";

export default async function ElevesPage({ searchParams }: { searchParams: Promise<{ created?: string; error?: string; code?: string }> }) {
  const { profile } = await requireProfile(["school_admin", "platform_admin"]);
  if (!profile.school_id) return <div className="text-sm text-ink-muted">Aucun établissement rattaché.</div>;
  const [{ data: students }, structure] = await Promise.all([listStudents(profile.school_id), listStructure(profile.school_id)]);
  const params = await searchParams;
  const { data: classes } = await (await import("@/lib/data/admin")).listClasses(profile.school_id);

  return (
    <div className="space-y-6">
      <PageHeader title="Élèves" description="Comptes élèves, inscriptions et invitations." />
      {params.created && <p className="text-sm text-green-700">Invitation créée. Partagez le code avec l’élève.</p>}
      {params.error && <p className="text-sm text-red-600">Erreur: {params.error}</p>}

      <Card>
        <CardContent className="p-5">
          <h2 className="text-base font-semibold text-ink">Inviter un élève</h2>
          <p className="mt-1 text-sm text-ink-muted">Le rôle est fixé par l’invitation (l’élève ne peut pas s’inscrire comme professeur).</p>
          <form action={createInvitationAction} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input type="hidden" name="role" value="student" />
            <Input label="Email (optionnel)" name="email" type="email" placeholder="eleve@exemple.com" />
            <Select label="Classe (optionnel)" name="class_id" defaultValue="">
              <option value="">Aucune (à affecter plus tard)</option>
              {(classes ?? []).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
            <div className="flex items-end">
              <Button type="submit" className="w-full">Générer l’invitation</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {!students?.length ? (
        <EmptyState icon={GraduationCap} title="Aucun élève" description="Les élèves apparaîtront ici après activation de leur code d’invitation." />
      ) : (
        <TableWrap>
          <thead className="bg-surface-subtle/70">
            <tr><Th>Nom</Th><Th>Identifiant</Th><Th>Classe</Th><Th>Statut</Th></tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {students.map((s: any) => {
              const sp = Array.isArray(s.student_profiles) ? s.student_profiles[0] : s.student_profiles;
              const enr = (s.enrollments ?? []).find((e: any) => e.status === "active");
              const cls = enr?.classes?.name ?? "—";
              const name = sp ? `${sp.last_name} ${sp.first_name}` : (s.display_name ?? "—");
              return (
                <tr key={s.id} className="hover:bg-surface-subtle/40">
                  <Td className="font-medium"><a className="text-brand hover:underline" href={`/admin/eleves/${s.id}`}>{name}</a></Td>
                  <Td>{sp?.student_number ?? "—"}</Td>
                  <Td>{cls}</Td>
                  <Td>{s.status === "active" ? <Badge tone="green">Actif</Badge> : <Badge tone="amber">{s.status}</Badge>}</Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      )}
    </div>
  );
}
