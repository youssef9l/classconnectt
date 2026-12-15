import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { homeForRole, isRoleAllowed } from "@/lib/auth/routes";
import type { AppRole } from "@/types/database";

const PUBLIC_PATHS = ["/login", "/inscription", "/mot-de-passe-oublie", "/confidentialite", "/conditions", "/auth/callback"];

function isPublic(pathname: string) {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

type CookieToSet = { name: string; value: string; options: CookieOptions };

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // IMPORTANT: ne pas mettre de logique entre createServerClient et getUser().
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // Assets / public routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/icons") ||
    pathname === "/manifest.webmanifest" ||
    pathname === "/favicon.ico" ||
    pathname === "/sw.js"
  ) {
    return response;
  }

  if (!user && !isPublic(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (user) {
    // Récupérer le rôle réel depuis la DB (jamais depuis le client).
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, status")
      .eq("id", user.id)
      .maybeSingle();

    // Utilisateur connecté mais non rattaché / inactif : forcer vers inscription ou attente.
    if ((!profile || profile.status !== "active") && !isPublic(pathname)) {
      const url = request.nextUrl.clone();
      url.pathname = "/inscription";
      url.searchParams.set("step", "invite");
      return NextResponse.redirect(url);
    }

    if (profile?.status === "active") {
      const role = profile.role as AppRole;

      // Déjà connecté : éviter de revenir sur login/inscription.
      if (pathname === "/login" || pathname === "/inscription") {
        const url = request.nextUrl.clone();
        url.pathname = homeForRole(role);
        url.search = "";
        return NextResponse.redirect(url);
      }

      // Mauvais espace → renvoyer vers l'espace du rôle.
      if (!isPublic(pathname) && !isRoleAllowed(role, pathname) && pathname !== "/") {
        const url = request.nextUrl.clone();
        url.pathname = homeForRole(role);
        return NextResponse.redirect(url);
      }
    }
  }

  return response;
}
