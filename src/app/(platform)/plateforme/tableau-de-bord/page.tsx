import { requireProfile } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { Building2, Users, GraduationCap } from "lucide-react";

export default async function PlatformDashboardPage() {
  const { supabase } = await requireProfile(["platform_admin"]);
  const [schools, profiles] = await Promise.all([
    supabase.from("schools").select("id", { count: "exact", head: true }),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
  ]);
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-semibold text-ink">Tableau de bord plateforme</h1><p className="mt-1 text-sm text-ink-muted">Vue globale ClassConnect.</p></div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-5 flex items-center gap-4"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand"><Building2 size={22} /></div><div><p className="text-2xl font-semibold text-ink">{schools.count ?? 0}</p><p className="text-sm text-ink-muted">Établissements</p></div></CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><Users size={22} /></div><div><p className="text-2xl font-semibold text-ink">{profiles.count ?? 0}</p><p className="text-sm text-ink-muted">Profils</p></div></CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><GraduationCap size={22} /></div><div><p className="text-sm font-medium text-ink">MVP</p><p className="text-sm text-ink-muted">Base multi-établissements prête</p></div></CardContent></Card>
      </div>
    </div>
  );
}
