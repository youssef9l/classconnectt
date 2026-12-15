import { requireProfile } from "@/lib/auth/session";
import { Card, CardContent } from "@/components/ui/card";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

async function saveGoalAction(formData: FormData) {
  "use server";
  const { supabase, user } = await requireProfile(["student"]);
  const target = Number(formData.get("target"));
  const { data: enrollment } = await supabase.from("enrollments").select("academic_year_id").eq("student_id", user.id).eq("status", "active").maybeSingle();
  if (!enrollment?.academic_year_id || !Number.isFinite(target)) redirect("/objectifs?error=1");
  const { error } = await supabase.from("student_goals").upsert({ student_id: user.id, academic_year_id: enrollment.academic_year_id, target }, { onConflict: "student_id,academic_year_id,subject_id" } as any);
  // fallback: simple insert if upsert constraint name differs
  if (error) {
    await supabase.from("student_goals").insert({ student_id: user.id, academic_year_id: enrollment.academic_year_id, target });
  }
  revalidatePath("/objectifs");
  redirect("/objectifs?saved=1");
}

export default async function ObjectifsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { supabase, user } = await requireProfile(["student"]);
  const { data: goals } = await supabase.from("student_goals").select("id,target,created_at").eq("student_id", user.id).order("created_at", { ascending: false }).limit(10);
  const params = await searchParams;
  return (
    <div className="space-y-6 max-w-2xl">
      <div><h1 className="text-2xl font-semibold text-ink">Mon objectif</h1><p className="mt-1 text-sm text-ink-muted">Définissez un objectif de moyenne pour suivre votre progression.</p></div>
      {params.saved && <p className="text-sm text-green-700">Objectif enregistré.</p>}
      {params.error && <p className="text-sm text-red-600">Impossible d’enregistrer (vérifiez votre inscription active).</p>}
      <Card><CardContent className="p-5">
        <form action={saveGoalAction} className="flex gap-3 items-end">
          <div className="flex-1"><Input label="Objectif (/20)" name="target" type="number" min={0} max={20} step={0.5} defaultValue={goals?.[0]?.target ?? 16} required /></div>
          <Button type="submit">Enregistrer</Button>
        </form>
        {goals?.[0] && <p className="mt-4 text-sm text-ink-muted">Objectif actuel : <span className="font-semibold text-ink">{goals[0].target}/20</span></p>}
      </CardContent></Card>
    </div>
  );
}
