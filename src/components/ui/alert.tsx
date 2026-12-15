import { cn } from "@/lib/utils";

export function Alert({
  className,
  variant = "info",
  children,
}: {
  className?: string;
  variant?: "info" | "error" | "success";
  children: React.ReactNode;
}) {
  const styles = {
    info: "bg-brand-50 text-brand-700 border-brand-100",
    error: "bg-red-50 text-red-700 border-red-100",
    success: "bg-green-50 text-green-700 border-green-100",
  } as const;
  return (
    <div className={cn("rounded-lg border px-3 py-2 text-sm", styles[variant], className)}>
      {children}
    </div>
  );
}
