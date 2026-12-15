import { requireProfile } from "@/lib/auth/session";
import { createStructureAction } from "../actions";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export default async function ParametresPage({ searchParams }: { searchParams: Promise<{ created?: string; error?: string }> }) {
  const { profile, supabase } = await requireProfile(["school_admin", "platform_admin"]);
  if (!profile.school_id) return <div className="text-sm text-ink-muted">Aucun établissement rattaché.</div>;
  const schoolId = profile.school_id;
  const [campuses, years, cycles, levels, tracks] = await Promise.all([
    supabase.from("campuses").select("id,name").eq("school_id", schoolId).order("name"),
    supabase.from("academic_years").select("id,name,is_current,starts_on,ends_on").eq("school_id", schoolId).order("starts_on", { ascending: false }),
    supabase.from("cycles").select("id,name,position").eq("school_id", schoolId).order("position"),
    supabase.from("levels").select("id,name,position,cycles(name)").eq("school_id", schoolId).order("position"),
    supabase.from("tracks").select("id,name,levels(name)").eq("school_id", schoolId).order("name"),
  ]);
  const params = await searchParams;
  return (
    <div className="space-y-6">
      <PageHeader title="Paramètres de structure" description="Configurez la structure scolaire. Tout est dynamique, sans limite." />
      {params.created && <Alert variant="success">Élément créé.</Alert>}
      {params.error && <Alert variant="error">Erreur: {params.error}</Alert>}

      <div className="grid gap-6 xl:grid-cols-2">
        <Card><CardContent className="p-5">
          <h2 className="font-semibold text-ink">Campus</h2>
          <ul className="mt-3 space-y-1 text-sm text-ink-muted">{(campuses.data ?? []).map((c: any) => <li key={c.id}>• {c.name}</li>)}{!(campuses.data ?? []).length && <li>Aucun campus.</li>}</ul>
          <form action={createStructureAction} className="mt-4 flex gap-2"><input type="hidden" name="kind" value="campus" /><Input name="name" placeholder="Nom du campus" required /><Button type="submit">Ajouter</Button></form>
        </CardContent></Card>

        <Card><CardContent className="p-5">
          <h2 className="font-semibold text-ink">Année scolaire</h2>
          <ul className="mt-3 space-y-1 text-sm text-ink-muted">{(years.data ?? []).map((y: any) => <li key={y.id}>• {y.name} {y.is_current ? <span className="text-green-700">(actuelle)</span> : ""}</li>)}{!(years.data ?? []).length && <li>Aucune année.</li>}</ul>
          <form action={createStructureAction} className="mt-4 grid gap-2">
            <input type="hidden" name="kind" value="academic_year" />
            <Input name="name" placeholder="Ex. 2025-2026" required />
            <div className="grid grid-cols-2 gap-2"><Input name="starts_on" type="date" required /><Input name="ends_on" type="date" required /></div>
            <label className="flex items-center gap-2 text-sm text-ink-muted"><input type="checkbox" name="is_current" /> Année actuelle</label>
            <Button type="submit">Ajouter</Button>
          </form>
        </CardContent></Card>

        <Card><CardContent className="p-5">
          <h2 className="font-semibold text-ink">Cycles</h2>
          <ul className="mt-3 space-y-1 text-sm text-ink-muted">{(cycles.data ?? []).map((c: any) => <li key={c.id}>• {c.name}</li>)}{!(cycles.data ?? []).length && <li>Aucun cycle.</li>}</ul>
          <form action={createStructureAction} className="mt-4 flex gap-2"><input type="hidden" name="kind" value="cycle" /><Input name="name" placeholder="Ex. Collège" required /><Input name="position" type="number" placeholder="Ordre" className="w-24" /><Button type="submit">Ajouter</Button></form>
        </CardContent></Card>

        <Card><CardContent className="p-5">
          <h2 className="font-semibold text-ink">Niveaux</h2>
          <ul className="mt-3 space-y-1 text-sm text-ink-muted">{(levels.data ?? []).map((l: any) => <li key={l.id}>• {(l.cycles?.name ? `${l.cycles.name} — ` : "")}{l.name}</li>)}{!(levels.data ?? []).length && <li>Aucun niveau.</li>}</ul>
          <form action={createStructureAction} className="mt-4 grid gap-2">
            <input type="hidden" name="kind" value="level" />
            <Input name="name" placeholder="Ex. 1ère année Bac" required />
            <Select name="cycle_id" required defaultValue=""><option value="" disabled>Cycle…</option>{(cycles.data ?? []).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
            <Input name="position" type="number" placeholder="Ordre" />
            <Button type="submit">Ajouter</Button>
          </form>
        </CardContent></Card>

        <Card className="xl:col-span-2"><CardContent className="p-5">
          <h2 className="font-semibold text-ink">Filières</h2>
          <ul className="mt-3 flex flex-wrap gap-2 text-sm text-ink-muted">{(tracks.data ?? []).map((t: any) => <li key={t.id} className="rounded-full bg-surface-subtle px-3 py-1">{t.name} {t.levels?.name ? `(${t.levels.name})` : ""}</li>)}{!(tracks.data ?? []).length && <li>Aucune filière.</li>}</ul>
          <form action={createStructureAction} className="mt-4 grid gap-2 sm:grid-cols-3">
            <input type="hidden" name="kind" value="track" />
            <Input name="name" placeholder="Ex. Sciences expérimentales" required />
            <Select name="level_id" required defaultValue=""><option value="" disabled>Niveau…</option>{(levels.data ?? []).map((l: any) => <option key={l.id} value={l.id}>{l.name}</option>)}</Select>
            <div className="flex items-end"><Button type="submit" className="w-full">Ajouter</Button></div>
          </form>
        </CardContent></Card>
      </div>
    </div>
  );
}
