import { requireProfile } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { BookOpen } from "lucide-react";
import Link from "next/link";
import { ensureBirthdayNotifications } from "@/lib/birthday";

export default async function StudentAccueilPage() {
  const { profile, supabase, user } = await requireProfile(["student"]);
  await ensureBirthdayNotifications(supabase);
  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("id,classes(id,name,levels(name),tracks(name))")
    .eq("student_id", user.id)
    .eq("status", "active")
    .maybeSingle();

  const { data: assignments } = await supabase
    .from("assignments")
    .select("id,title,due_at,status,class_subjects(subjects(name),classes(name))")
    .eq("status", "published")
    .order("due_at", { ascending: true })
    .limit(10);

  const { data: announcements } = await supabase
    .from("announcements")
    .select("id,title,published_at,body")
    .order("published_at", { ascending: false })
    .limit(5);

  const cls: any = (enrollment as any)?.classes;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Bonjour{profile.display_name ? `, ${profile.display_name}` : ""}</h1>
        <p className="mt-1 text-sm text-ink-muted">{cls ? `Classe : ${cls.name}${cls.levels?.name ? ` · ${cls.levels.name}` : ""}${cls.tracks?.name ? ` · ${cls.tracks.name}` : ""}` : "Votre classe apparaîtra ici une fois l’inscription validée."}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-5"><p className="text-sm text-ink-muted">Classe</p><p className="mt-1 text-lg font-semibold text-ink">{cls?.name ?? "—"}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-ink-muted">Devoirs visibles</p><p className="mt-1 text-lg font-semibold text-ink">{assignments?.length ?? 0}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-ink-muted">Annonces</p><p className="mt-1 text-lg font-semibold text-ink">{announcements?.length ?? 0}</p></CardContent></Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card><CardContent className="p-5">
          <div className="flex items-center justify-between"><h2 className="font-semibold text-ink">Devoirs à venir</h2><Link href="/devoirs" className="text-sm font-medium text-brand hover:underline">Voir tout</Link></div>
          <div className="mt-4 space-y-3">
            {(assignments ?? []).length ? (assignments ?? []).map((a: any) => (
              <div key={a.id} className="flex items-start justify-between gap-3 rounded-xl border border-surface-border p-3">
                <div>
                  <p className="font-medium text-ink">{a.title}</p>
                  <p className="text-xs text-ink-muted">{a.class_subjects?.subjects?.name ?? "Matière"}{a.due_at ? ` · échéance ${new Date(a.due_at).toLocaleDateString("fr-FR")}` : ""}</p>
                </div>
                <Badge tone={a.due_at && new Date(a.due_at) < new Date() ? "red" : "blue"}>{a.due_at && new Date(a.due_at) < new Date() ? "En retard" : "À faire"}</Badge>
              </div>
            )) : <EmptyState icon={BookOpen} title="Aucun devoir" description="Les devoirs publiés par vos professeurs apparaîtront ici." />}
          </div>
        </CardContent></Card>

        <Card><CardContent className="p-5">
          <h2 className="font-semibold text-ink">Annonces</h2>
          <div className="mt-4 space-y-3">
            {(announcements ?? []).length ? (announcements ?? []).map((an: any) => (
              <div key={an.id} className="rounded-xl border border-surface-border p-3">
                <p className="font-medium text-ink">{an.title}</p>
                <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{an.body}</p>
                <p className="mt-2 text-xs text-ink-faint">{new Date(an.published_at).toLocaleString("fr-FR")}</p>
              </div>
            )) : <p className="text-sm text-ink-muted">Aucune annonce pour le moment.</p>}
          </div>
        </CardContent></Card>
      </div>
    </div>
  );
}
