import type { AppRole } from "@/types/database";

export function homeForRole(role: AppRole): string {
  switch (role) {
    case "student":
      return "/accueil";
    case "teacher":
      return "/enseignant/accueil";
    case "school_admin":
      return "/admin/tableau-de-bord";
    case "platform_admin":
      return "/plateforme/tableau-de-bord";
    default:
      return "/login";
  }
}

export function isRoleAllowed(role: AppRole, pathname: string): boolean {
  if (pathname.startsWith("/admin")) return role === "school_admin" || role === "platform_admin";
  if (pathname.startsWith("/plateforme")) return role === "platform_admin";
  if (pathname.startsWith("/enseignant")) return role === "teacher";
  // student space uses unprefixed app routes like /accueil, /matieres...
  const studentPrefixes = ["/accueil", "/matieres", "/devoirs", "/notes", "/messages", "/notifications", "/profil", "/objectifs"];
  if (studentPrefixes.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    return role === "student";
  }
  return true;
}
