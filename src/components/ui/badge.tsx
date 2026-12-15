import { cn } from "@/lib/utils";

const styles = {
  default: "bg-slate-100 text-slate-700",
  blue: "bg-brand-50 text-brand-700",
  green: "bg-green-50 text-green-700",
  red: "bg-red-50 text-red-700",
  amber: "bg-amber-50 text-amber-700",
} as const;

export function Badge({ children, tone = "default", className }: { children: React.ReactNode; tone?: keyof typeof styles; className?: string }) {
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium", styles[tone], className)}>{children}</span>;
}
