import { requireProfile } from "@/lib/auth/session";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function createAnnouncementAction(formData: FormData) {
  "use server";
  const { profile, supabase, user } = await requireProfile(["school_admin", "platform_admin", "teacher"]);
  if (!profile.school_id) redirect("/admin/annonces?error=no_school");
  const title = String(formData.get("title") || "").trim();
  const body = String(formData.get("body") || "").trim();
  if (!title || !body) redirect("/admin/annonces?error=missing");
  const { data: ann, error } = await supabase.from("announcements").insert({ school_id: profile.school_id, author_id: user.id, title, body }).select("id").maybeSingle();
  if (error || !ann) redirect(`/admin/annonces?error=${encodeURIComponent(error?.message || "create")}`);
  // Default target: whole school
  await supabase.from("announcement_targets").insert({ announcement_id: ann.id, audience: "school" });
  revalidatePath("/admin/annonces");
  redirect("/admin/annonces?created=1");
}

export default async function AnnoncesPage({ searchParams }: { searchParams: Promise<{ created?: string; error?: string }> }) {
  const { profile, supabase } = await requireProfile(["school_admin", "platform_admin", "teacher"]);
  if (!profile.school_id) return <div className="text-sm text-ink-muted">Aucun établissement rattaché.</div>;
  const { data: announcements } = await supabase.from("announcements").select("id,title,body,published_at").eq("school_id", profile.school_id).order("published_at", { ascending: false }).limit(50);
  const params = await searchParams;
  return (
    <div className="space-y-6">
      <PageHeader title="Annonces" description="Publiez des informations pour l’établissement." />
      {params.created && <Alert variant="success">Annonce publiée.</Alert>}
      {params.error && <Alert variant="error">Erreur: {params.error}</Alert>}
      <Card><CardContent className="p-5">
        <h2 className="font-semibold text-ink">Nouvelle annonce</h2>
        <form action={createAnnouncementAction} className="mt-4 space-y-4">
          <Input name="title" label="Titre" required placeholder="Ex. Réunion parents-profs" />
          <Textarea name="body" label="Message" required placeholder="Contenu de l’annonce..." />
          <Button type="submit">Publier</Button>
        </form>
      </CardContent></Card>
      <div className="space-y-3">
        {(announcements ?? []).map((a: any) => (
          <Card key={a.id}><CardContent className="p-5"><p className="font-medium text-ink">{a.title}</p><p className="mt-2 whitespace-pre-wrap text-sm text-ink-muted">{a.body}</p><p className="mt-3 text-xs text-ink-faint">{new Date(a.published_at).toLocaleString("fr-FR")}</p></CardContent></Card>
        ))}
        {!(announcements ?? []).length && <p className="text-sm text-ink-muted">Aucune annonce.</p>}
      </div>
    </div>
  );
}
