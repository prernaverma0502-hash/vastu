"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface RadioCardProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "title"> {
  selected?: boolean;
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
}

/**
 * Large selectable tile for Kit Builder steps, box upgrades, and delivery/payment options.
 */
const RadioCard = React.forwardRef<HTMLButtonElement, RadioCardProps>(
  ({ className, selected = false, title, description, icon, badge, ...props }, ref) => {
    return (
      <button
        ref={ref}
        type="button"
        role="radio"
        aria-checked={selected}
        className={cn(
          "group relative flex w-full flex-col items-start gap-2 rounded-card border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2",
          selected
            ? "border-brand-green bg-brand-ivory/70 shadow-soft"
            : "border-brand-border bg-brand-surface hover:border-brand-gold hover:bg-brand-ivory/30",
          className
        )}
        {...props}
      >
        <div className="flex w-full items-start justify-between gap-3">
          {/* On narrow phones (2 cards per row) the icon sits above the title so the title has room. */}
          <div className="flex min-w-0 flex-col items-start gap-2 min-[480px]:flex-row min-[480px]:items-center min-[480px]:gap-3">
            {icon && (
              <span
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-lg transition-colors",
                  selected
                    ? "border-brand-green bg-brand-green text-brand-bg"
                    : "border-brand-border bg-brand-ivory text-brand-green"
                )}
              >
                {icon}
              </span>
            )}
            <div className="min-w-0">
              <div className="break-words font-serif text-lg font-semibold leading-snug text-brand-text">
                {title}
              </div>
              {badge && <div className="mt-0.5">{badge}</div>}
            </div>
          </div>
          <span
            className={cn(
              "mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
              selected
                ? "border-brand-green bg-brand-green text-brand-bg"
                : "border-brand-border bg-brand-surface"
            )}
          >
            {selected && <Check className="h-3 w-3 stroke-[2.5]" />}
          </span>
        </div>
        {description && <p className="text-sm text-brand-muted">{description}</p>}
      </button>
    );
  }
);
RadioCard.displayName = "RadioCard";

export { RadioCard };
