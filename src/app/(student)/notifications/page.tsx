import { requireProfile } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Bell } from "lucide-react";

export default async function StudentNotificationsPage() {
  const { supabase, user } = await requireProfile(["student"]);
  const { data: notifications } = await supabase.from("notifications").select("id,title,body,created_at,is_read,link").eq("profile_id", user.id).order("created_at", { ascending: false }).limit(50);
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-semibold text-ink">Notifications</h1><p className="mt-1 text-sm text-ink-muted">Dernières informations importantes.</p></div>
      {(notifications ?? []).length ? (
        <div className="space-y-3">{(notifications ?? []).map((n: any) => (
          <Card key={n.id}><CardContent className="p-4"><div className="flex items-start justify-between gap-3"><div><p className="font-medium text-ink">{n.title}</p>{n.body && <p className="mt-1 text-sm text-ink-muted">{n.body}</p>}</div><span className="text-xs text-ink-faint">{new Date(n.created_at).toLocaleString("fr-FR")}</span></div></CardContent></Card>
        ))}</div>
      ) : <EmptyState icon={Bell} title="Aucune notification" description="Vous serez notifié ici pour les devoirs, notes et annonces." />}
    </div>
  );
}
