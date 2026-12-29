import * as React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumb({ items, className }: BreadcrumbProps) {
  const hasMiddle = items.length > 2;

  return (
    <nav aria-label="Breadcrumb" className={cn("text-xs sm:text-sm", className)}>
      <ol className="flex items-center gap-1.5 overflow-hidden text-brand-muted sm:flex-wrap sm:overflow-visible">
        {items.map((item, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === items.length - 1;
          const isMiddle = !isFirst && !isLast;

          return (
            <React.Fragment key={`${item.label}-${idx}`}>
              {hasMiddle && idx === 1 && (
                <li
                  className="inline-flex shrink-0 items-center gap-1.5 sm:hidden"
                  aria-hidden="true"
                >
                  <ChevronRight className="h-3.5 w-3.5 text-brand-gold" aria-hidden />
                  <span>…</span>
                </li>
              )}
              <li
                className={cn(
                  "items-center gap-1.5",
                  isMiddle ? "hidden sm:inline-flex" : "inline-flex",
                  isLast ? "min-w-0" : "shrink-0"
                )}
              >
                {idx > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0 text-brand-gold" aria-hidden />}
                {item.href && !isLast ? (
                  <Link
                    href={item.href}
                    className="inline-flex min-h-6 items-center whitespace-nowrap transition-colors hover:text-brand-green focus-visible:outline-none focus-visible:underline"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span
                    className={cn(isLast && "truncate font-medium text-brand-text sm:whitespace-normal")}
                    aria-current={isLast ? "page" : undefined}
                  >
                    {item.label}
                  </span>
                )}
              </li>
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
