import { requireProfile } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { MessageSquare } from "lucide-react";

export default async function StudentMessagesPage() {
  const { supabase, user } = await requireProfile(["student"]);
  const { data: member } = await supabase.from("channel_members").select("channel_id,channels(id,name,kind)").eq("profile_id", user.id).limit(100);
  const channels = (member ?? []).map((m: any) => m.channels).filter(Boolean);
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-semibold text-ink">Messages</h1><p className="mt-1 text-sm text-ink-muted">Canaux de classe et de matière accessibles à votre compte.</p></div>
      {channels.length ? (
        <div className="grid gap-3">{channels.map((c: any) => (
          <Card key={c.id}><CardContent className="p-4 flex items-center justify-between"><div><p className="font-medium text-ink">{c.name}</p><p className="text-xs text-ink-muted">{c.kind}</p></div></CardContent></Card>
        ))}</div>
      ) : <EmptyState icon={MessageSquare} title="Aucun canal disponible" description="Les canaux apparaîtront après configuration de votre classe et de vos matières." />}
    </div>
  );
}
