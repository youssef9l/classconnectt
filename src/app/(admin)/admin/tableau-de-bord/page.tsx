import { requireProfile } from "@/lib/auth/session";
import { getAdminDashboard } from "@/lib/data/admin";
import { Card, CardContent } from "@/components/ui/card";
import { GraduationCap, UserCog, School, UserCheck } from "lucide-react";
import { ensureBirthdayNotifications } from "@/lib/birthday";

export default async function AdminDashboardPage() {
  const { profile, supabase } = await requireProfile(["school_admin", "platform_admin"]);
  await ensureBirthdayNotifications(supabase);
  if (!profile.school_id) {
    return <div className="text-sm text-ink-muted">Aucun établissement rattaché à ce compte.</div>;
  }
  const stats = await getAdminDashboard(profile.school_id);
  const cards = [
    { label: "Élèves", value: stats.students, icon: GraduationCap, tone: "text-brand bg-brand-50" },
    { label: "Professeurs", value: stats.teachers, icon: UserCog, tone: "text-emerald-700 bg-emerald-50" },
    { label: "Classes actives", value: stats.classes, icon: School, tone: "text-amber-700 bg-amber-50" },
    { label: "Élèves actifs", value: stats.activeStudents, icon: UserCheck, tone: "text-violet-700 bg-violet-50" },
  ];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Tableau de bord</h1>
        <p className="mt-1 text-sm text-ink-muted">Vue d’ensemble de l’établissement.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${c.tone}`}><c.icon size={22} /></div>
              <div>
                <p className="text-2xl font-semibold text-ink">{c.value}</p>
                <p className="text-sm text-ink-muted">{c.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="p-5">
          <h2 className="text-base font-semibold text-ink">Démarrage</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink-muted">
            <li>Créez les campus, années scolaires, cycles, niveaux et filières (via Supabase SQL ou l’interface à compléter).</li>
            <li>Créez les matières, puis les classes.</li>
            <li>Invitez les professeurs et les élèves avec un code d’invitation.</li>
            <li>Affectez les professeurs aux matières de chaque classe.</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
