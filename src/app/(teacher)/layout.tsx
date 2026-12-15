import { TeacherShell } from "@/components/layout/teacher-shell";

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return <TeacherShell title="Espace professeur" subtitle="Les Écoles Lahlou">{children}</TeacherShell>;
}