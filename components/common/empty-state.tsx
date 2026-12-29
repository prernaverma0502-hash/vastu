import * as React from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-card border border-dashed border-brand-border bg-brand-ivory/40 px-6 py-12 text-center",
        className
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-brand-gold/40 bg-brand-surface text-brand-gold-dark shadow-soft">
        {icon ?? <Sparkles className="h-5 w-5" />}
      </div>
      <h3 className="font-serif text-2xl font-semibold text-brand-text">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-brand-muted">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
