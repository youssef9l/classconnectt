import * as React from "react";
import { cn } from "@/lib/utils";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, hint, id, children, ...props }, ref) => {
    const inputId = id || props.name;
    return (
      <label className="block">
        {label && <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>}
        <select
          ref={ref}
          id={inputId}
          className={cn(
            "flex h-10 w-full rounded-lg border border-surface-border bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:bg-surface-subtle",
            error && "border-danger",
            className,
          )}
          {...props}
        >
          {children}
        </select>
        {hint && !error && <span className="mt-1 block text-xs text-ink-muted">{hint}</span>}
        {error && <span className="mt-1 block text-xs text-danger">{error}</span>}
      </label>
    );
  },
);
Select.displayName = "Select";
