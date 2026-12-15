import { AdminShell } from "@/components/layout/admin-shell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell title="Administration" subtitle="Gestion de l'établissement">{children}</AdminShell>;
}