import { requireProfile } from "@/lib/auth/session";
import { listStructure } from "@/lib/data/admin";
import { createClassAction } from "../../actions";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import Link from "next/link";

export default async function NewClassPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { profile } = await requireProfile(["school_admin", "platform_admin"]);
  if (!profile.school_id) return <div className="text-sm text-ink-muted">Aucun établissement rattaché.</div>;
  const structure = await listStructure(profile.school_id);
  const params = await searchParams;
  const missingStructure = structure.campuses.length === 0 || structure.years.length === 0 || structure.levels.length === 0;

  return (
    <div>
      <PageHeader title="Nouvelle classe" description="La classe sera disponible immédiatement pour les affectations et inscriptions." action={<Link href="/admin/classes" className="text-sm font-medium text-brand hover:underline">Retour</Link>} />
      {params.error && <Alert variant="error" className="mb-4">Impossible de créer la classe. Vérifiez les champs et la structure scolaire ({params.error}).</Alert>}
      {missingStructure && (
        <Alert variant="info" className="mb-4">
          Avant de créer une classe, créez au minimum un campus, une année scolaire et un niveau dans <Link href="/admin/parametres" className="underline">Paramètres</Link>.
        </Alert>
      )}
      <Card className="max-w-2xl">
        <CardContent className="p-6">
          <form action={createClassAction} className="space-y-4">
            <Input label="Nom de la classe" name="name" required placeholder="Ex. 1BAC Sciences Expérimentales A" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Campus" name="campus_id" required defaultValue="">
                <option value="" disabled>Choisir…</option>
                {structure.campuses.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
              <Select label="Année scolaire" name="academic_year_id" required defaultValue="">
                <option value="" disabled>Choisir…</option>
                {structure.years.map((y: any) => <option key={y.id} value={y.id}>{y.name}{y.is_current ? " (actuelle)" : ""}</option>)}
              </Select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Niveau" name="level_id" required defaultValue="">
                <option value="" disabled>Choisir…</option>
                {structure.levels.map((l: any) => <option key={l.id} value={l.id}>{l.cycles?.name ? `${l.cycles.name} — ${l.name}` : l.name}</option>)}
              </Select>
              <Select label="Filière (optionnel)" name="track_id" defaultValue="">
                <option value="">Aucune</option>
                {structure.tracks.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </Select>
            </div>
            <Input label="Capacité (optionnel)" name="capacity" type="number" min={1} placeholder="Ex. 35" />
            <div className="flex gap-3 pt-2">
              <Button type="submit">Créer la classe</Button>
              <Link href="/admin/classes" className="inline-flex h-10 items-center rounded-lg border border-surface-border px-4 text-sm font-medium text-ink hover:bg-surface-subtle">Annuler</Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
