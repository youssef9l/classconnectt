import { AppShell } from "@/components/layout/app-shell";
import { Building2, LayoutDashboard } from "lucide-react";

const nav = [
  { href: "/plateforme/tableau-de-bord", label: "Tableau de bord", icon: <LayoutDashboard size={20} /> },
  { href: "/plateforme/etablissements", label: "Établissements", icon: <Building2 size={20} /> },
];

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return <AppShell nav={nav} title="Plateforme" subtitle="Administration ClassConnect">{children}</AppShell>;
}