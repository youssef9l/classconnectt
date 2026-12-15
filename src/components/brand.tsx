import { GraduationCap } from "lucide-react";

export function Brand({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white">
        <GraduationCap size={20} />
      </div>
      <span className="text-lg font-semibold tracking-tight text-ink">
        Class<span className="text-brand">Connect</span>
      </span>
    </div>
  );
}
