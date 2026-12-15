import type { SupabaseClient } from "@supabase/supabase-js";

export async function ensureBirthdayNotifications(supabase: SupabaseClient) {
  try {
    await supabase.rpc("generate_birthday_notifications");
  } catch {
    // Migration 0005 may not be applied yet; ignore silently.
  }
}
