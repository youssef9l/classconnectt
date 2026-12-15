import { requireProfile } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function updateProfileAction(formData: FormData) {
  "use server";
  const { supabase, user } = await requireProfile();
  const display_name = String(formData.get("display_name") || "").trim() || null;
  const locale = String(formData.get("locale") || "fr");
  const { error } = await supabase.from("profiles").update({ display_name, locale }).eq("id", user.id);
  if (error) redirect(`/profil?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/profil");
  redirect("/profil?saved=1");
}

export default async function StudentProfilePage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { profile, supabase, user } = await requireProfile(["student"]);
  const { data: privateProfile } = await supabase.from("student_profiles").select("first_name,last_name,student_number").eq("profile_id", user.id).maybeSingle();
  const params = await searchParams;
  return (
    <div className="space-y-6 max-w-2xl">
      <div><h1 className="text-2xl font-semibold text-ink">Mon profil</h1><p className="mt-1 text-sm text-ink-muted">Gérez les informations autorisées de votre compte.</p></div>
      {params.saved && <p className="text-sm text-green-700">Profil enregistré.</p>}
      {params.error && <p className="text-sm text-red-600">Erreur: {params.error}</p>}
      <Card><CardContent className="p-5 space-y-4">
        <div>
          <p className="text-sm text-ink-muted">Identité scolaire (gérée par l’administration)</p>
          <p className="mt-1 font-medium text-ink">{privateProfile ? `${privateProfile.first_name} ${privateProfile.last_name}` : "—"}{privateProfile?.student_number ? ` · ${privateProfile.student_number}` : ""}</p>
        </div>
        <form action={updateProfileAction} className="space-y-4">
          <Input label="Pseudo affiché" name="display_name" defaultValue={profile.display_name ?? ""} placeholder="Ex. Youssef L." />
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink">Langue</span>
            <select name="locale" defaultValue={profile.locale} className="h-10 w-full rounded-lg border border-surface-border bg-white px-3 text-sm">
              <option value="fr">Français</option>
              <option value="ar">Arabe</option>
            </select>
          </label>
          <Button type="submit">Enregistrer</Button>
        </form>
      </CardContent></Card>
    </div>
  );
}
