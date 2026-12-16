"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { homeForRole } from "@/lib/auth/routes";

export async function signUpAction(formData: FormData) {
  const supabase = await createClient();
  const role = String(formData.get("role") || "").trim();
  const firstName = String(formData.get("firstName") || "").trim();
  const lastName = String(formData.get("lastName") || "").trim();
  const birthDate = String(formData.get("birthDate") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");

  if ((role !== "student" && role !== "teacher") || !firstName || !lastName || !birthDate) {
    redirect("/inscription?error=missing");
  }
  if (password.length < 8 && !email) {
    redirect("/inscription?error=password");
  }

  // If already logged in (ex: came back after email confirmation), just complete profile.
  const { data: { user: existingUser } } = await supabase.auth.getUser();

  if (!existingUser) {
    if (!email) redirect("/inscription?error=missing");
    if (password.length < 8) redirect("/inscription?error=password");

    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: firstName + " " + lastName.charAt(0) + "." } },
    });

    if (signUpError) {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) {
        // Could be wrong password or unconfirmed email
        redirect("/inscription?error=exists");
      }
    } else {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        // Email confirmation is enabled: try sign-in; if it fails, ask user to confirm then come back.
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) {
          redirect("/login?reason=confirm");
        }
      }
    }
  }

  const { data, error } = await supabase.rpc("self_register", {
    p_role: role,
    p_first_name: firstName,
    p_last_name: lastName,
    p_birth_date: birthDate,
  });

  if (error) {
    // Most common: school row missing in DB.
    redirect("/inscription?error=register");
  }

  const resolvedRole = (data as { role?: string } | null)?.role;
  if (resolvedRole === "student" || resolvedRole === "teacher" || resolvedRole === "school_admin" || resolvedRole === "platform_admin") {
    redirect(homeForRole(resolvedRole));
  }
  redirect("/login");
}
