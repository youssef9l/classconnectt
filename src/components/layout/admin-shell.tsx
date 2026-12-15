import { BookCopy, GraduationCap, LayoutDashboard, Megaphone, Settings, UserCog, Users, Link2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";

const nav = [
  { href: "/admin/tableau-de-bord", label: "Tableau de bord", icon: <LayoutDashboard size={20} /> },
  { href: "/admin/eleves", label: "Élèves", icon: <GraduationCap size={20} /> },
  { href: "/admin/professeurs", label: "Professeurs", icon: <UserCog size={20} /> },
  { href: "/admin/classes", label: "Classes", icon: <Users size={20} /> },
  { href: "/admin/matieres", label: "Matières", icon: <BookCopy size={20} /> },
  { href: "/admin/affectations", label: "Affectations", icon: <Link2 size={20} /> },
  { href: "/admin/annonces", label: "Annonces", icon: <Megaphone size={20} /> },
  { href: "/admin/parametres", label: "Paramètres", icon: <Settings size={20} /> },
];

export function AdminShell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return <AppShell nav={nav} title={title} subtitle={subtitle}>{children}</AppShell>;
}
