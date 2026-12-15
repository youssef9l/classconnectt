import { BookOpen, ClipboardList, Home, MessageSquare, User } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";

const nav = [
  { href: "/accueil", label: "Accueil", icon: <Home size={20} /> },
  { href: "/matieres", label: "Matières", icon: <BookOpen size={20} /> },
  { href: "/devoirs", label: "Devoirs", icon: <ClipboardList size={20} /> },
  { href: "/messages", label: "Messages", icon: <MessageSquare size={20} /> },
  { href: "/profil", label: "Profil", icon: <User size={20} /> },
];

export function StudentShell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return <AppShell nav={nav} title={title} subtitle={subtitle}>{children}</AppShell>;
}
