import { requireProfile } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, ClipboardCheck, School } from "lucide-react";
import Link from "next/link";
import { ensureBirthdayNotifications } from "@/lib/birthday";

export default async function TeacherAccueilPage() {
  const { profile, supabase, user } = await requireProfile(["teacher"]);
  await ensureBirthdayNotifications(supabase);
  const { data: assignments } = await supabase
    .from("teacher_assignments")
    .select("id,class_subjects(id,classes(id,name),subjects(id,name))")
    .eq("teacher_id", user.id)
    .limit(200);
  const classMap = new Map<string, any>();
  (assignments ?? []).forEach((a: any) => { const c = a.class_subjects?.classes; if (c) classMap.set(c.id, c); });
  const classes = Array.from(classMap.values());
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-semibold text-ink">Bonjour{profile.display_name ? `, ${profile.display_name}` : ""}</h1><p className="mt-1 text-sm text-ink-muted">Vos classes et espaces de travail.</p></div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-5"><p className="text-sm text-ink-muted">Classes affectées</p><p className="mt-1 text-2xl font-semibold text-ink">{classes.length}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-ink-muted">Affectations</p><p className="mt-1 text-2xl font-semibold text-ink">{(assignments ?? []).length}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-ink-muted">Accès</p><p className="mt-1 text-sm font-medium text-ink">Limité à vos classes</p></CardContent></Card>
      </div>
      <Card><CardContent className="p-5">
        <h2 className="font-semibold text-ink">Mes classes</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {classes.length ? classes.map((c: any) => (
            <Link key={c.id} href={`/enseignant/classes/${c.id}`} className="rounded-xl border border-surface-border p-4 hover:bg-surface-subtle/50">
              <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand"><School size={20} /></div><div><p className="font-medium text-ink">{c.name}</p><p className="text-xs text-ink-muted">Ouvrir la classe</p></div></div>
            </Link>
          )) : <p className="text-sm text-ink-muted">Aucune classe affectée pour le moment. Contactez l’administration.</p>}
        </div>
      </CardContent></Card>
    </div>
  );
}
