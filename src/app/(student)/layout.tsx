import { StudentShell } from "@/components/layout/student-shell";

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return <StudentShell title="Espace élève" subtitle="Les Écoles Lahlou">{children}</StudentShell>;
}