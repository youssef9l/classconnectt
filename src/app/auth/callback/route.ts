import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { homeForRole } from "@/lib/auth/routes";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role, status")
          .eq("id", user.id)
          .maybeSingle();

        if (profile?.status === "active") {
          const dest = next && next.startsWith("/") ? next : homeForRole(profile.role);
          return NextResponse.redirect(`${origin}${dest}`);
        }
      }

      return NextResponse.redirect(`${origin}/inscription?step=invite`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback`);
}
