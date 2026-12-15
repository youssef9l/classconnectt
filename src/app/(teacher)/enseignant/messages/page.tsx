import { requireProfile } from "@/lib/auth/session";
import { EmptyState } from "@/components/ui/empty-state";
import { MessageSquare } from "lucide-react";

export default async function TeacherMessagesPage() {
  await requireProfile(["teacher"]);
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-semibold text-ink">Messages</h1><p className="mt-1 text-sm text-ink-muted">Messagerie de classe (à activer après configuration des canaux).</p></div>
      <EmptyState icon={MessageSquare} title="Messagerie prête côté base" description="Les canaux de classe/matière sont créés automatiquement en base. L’interface de chat temps réel sera branchée sur Supabase Realtime dans la prochaine itération." />
    </div>
  );
}
