import { requireProfile } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";

export default async function TeacherProfilePage() {
  const { profile, supabase, user } = await requireProfile(["teacher"]);
  const { data: tp } = await supabase.from("teacher_profiles").select("first_name,last_name,specialty").eq("profile_id", user.id).maybeSingle();
  return (
    <div className="space-y-6 max-w-2xl">
      <div><h1 className="text-2xl font-semibold text-ink">Mon profil</h1><p className="mt-1 text-sm text-ink-muted">Informations de votre compte professeur.</p></div>
      <Card><CardContent className="p-5 space-y-3 text-sm">
        <div><p className="text-ink-muted">Nom</p><p className="font-medium text-ink">{tp ? `${tp.first_name} ${tp.last_name}` : profile.display_name ?? "—"}</p></div>
        <div><p className="text-ink-muted">Spécialité</p><p className="font-medium text-ink">{tp?.specialty ?? "—"}</p></div>
        <div><p className="text-ink-muted">Rôle</p><p className="font-medium text-ink">Professeur</p></div>
      </CardContent></Card>
    </div>
  );
}
