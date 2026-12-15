import { ClipboardCheck, Home, MessageSquare, School, User } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";

const nav = [
  { href: "/enseignant/accueil", label: "Accueil", icon: <Home size={20} /> },
  { href: "/enseignant/classes", label: "Mes classes", icon: <School size={20} /> },
  { href: "/enseignant/travaux", label: "Travaux", icon: <ClipboardCheck size={20} /> },
  { href: "/enseignant/messages", label: "Messages", icon: <MessageSquare size={20} /> },
  { href: "/enseignant/profil", label: "Profil", icon: <User size={20} /> },
];

export function TeacherShell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return <AppShell nav={nav} title={title} subtitle={subtitle}>{children}</AppShell>;
}
