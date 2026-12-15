import { requireProfile } from "@/lib/auth/session";
import { listTeachers } from "@/lib/data/admin";
import { createInvitationAction } from "../actions";
import { PageHeader } from "@/components/ui/page-header";
import { TableWrap, Th, Td } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { UserCog } from "lucide-react";

export default async function ProfesseursPage({ searchParams }: { searchParams: Promise<{ created?: string; error?: string; code?: string }> }) {
  const { profile } = await requireProfile(["school_admin", "platform_admin"]);
  if (!profile.school_id) return <div className="text-sm text-ink-muted">Aucun établissement rattaché.</div>;
  const { data: teachers } = await listTeachers(profile.school_id);
  const params = await searchParams;
  return (
    <div className="space-y-6">
      <PageHeader title="Professeurs" description="Comptes professeurs et invitations." />
      {params.created && <p className="text-sm text-green-700">Invitation créée. Partagez le code avec le professeur.</p>}
      {params.error && <p className="text-sm text-red-600">Erreur: {params.error}</p>}
      <Card>
        <CardContent className="p-5">
          <h2 className="text-base font-semibold text-ink">Inviter un professeur</h2>
          <p className="mt-1 text-sm text-ink-muted">Créez une invitation professeur (le rôle est fixé par l’invitation).</p>
          <form action={createInvitationAction} className="mt-4 grid gap-3 sm:grid-cols-3">
            <input type="hidden" name="role" value="teacher" />
            <Input label="Email (optionnel)" name="email" type="email" placeholder="prof@exemple.com" />
            <div className="flex items-end">
              <Button type="submit" className="w-full">Générer l’invitation</Button>
            </div>
          </form>
        </CardContent>
      </Card>
      {!teachers?.length ? (
        <EmptyState icon={UserCog} title="Aucun professeur" description="Les professeurs apparaîtront ici après activation de leur invitation." />
      ) : (
        <TableWrap>
          <thead className="bg-surface-subtle/70"><tr><Th>Nom</Th><Th>Spécialité</Th><Th>Statut</Th></tr></thead>
          <tbody className="divide-y divide-surface-border">
            {teachers.map((t: any) => {
              const tp = Array.isArray(t.teacher_profiles) ? t.teacher_profiles[0] : t.teacher_profiles;
              const name = tp ? `${tp.last_name} ${tp.first_name}` : (t.display_name ?? "—");
              return (
                <tr key={t.id} className="hover:bg-surface-subtle/40">
                  <Td className="font-medium">{name}</Td>
                  <Td>{tp?.specialty ?? "—"}</Td>
                  <Td>{t.status === "active" ? <Badge tone="green">Actif</Badge> : <Badge tone="amber">{t.status}</Badge>}</Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      )}
    </div>
  );
}
