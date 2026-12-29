import * as React from "react";
import { cn } from "@/lib/utils/cn";

export interface SectionHeadingProps {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  align?: "left" | "center";
  action?: React.ReactNode;
  className?: string;
}

export function SectionHeading({
  title,
  eyebrow,
  subtitle,
  align = "left",
  action,
  className,
}: SectionHeadingProps) {
  const isCentered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
        isCentered && "sm:flex-col sm:items-center text-center",
        className
      )}
    >
      <div className={cn("space-y-2", isCentered && "flex flex-col items-center")}>
        {eyebrow && (
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-gold-dark">
            {eyebrow}
          </p>
        )}
        <h2 className="font-serif text-3xl font-semibold tracking-tight text-brand-text sm:text-4xl">
          {title}
        </h2>
        <div
          className={cn("h-0.5 w-12 bg-brand-gold", isCentered && "mx-auto")}
          aria-hidden
        />
        {subtitle && (
          <p className="max-w-[70ch] break-words text-sm leading-relaxed text-brand-muted sm:text-base">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
