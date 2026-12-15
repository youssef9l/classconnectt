import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { AppRole, Profile } from "@/types/database";

export async function getCurrentProfile() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, profile: null as Profile | null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, school_id, display_name, avatar_path, locale, status, last_seen_at, created_at, updated_at")
    .eq("id", user.id)
    .maybeSingle<Profile>();

  return { supabase, user, profile: profile ?? null };
}

export async function requireProfile(allowed?: AppRole[]) {
  const { supabase, user, profile } = await getCurrentProfile();
  if (!user) redirect("/login");
  if (!profile || profile.status !== "active") redirect("/login?reason=pending");
  if (allowed && !allowed.includes(profile.role)) redirect("/");
  return { supabase, user, profile };
}
