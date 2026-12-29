"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";
import { formatMoney, type CurrencyCode } from "@/lib/utils/money";
import { useCurrencyStore } from "@/lib/stores/currency-store";

export interface PriceProps {
  paise: number;
  compareAtPaise?: number;
  currency?: CurrencyCode;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Price({
  paise,
  compareAtPaise,
  currency: currencyProp,
  size = "md",
  className,
}: PriceProps) {
  const storeCurrency = useCurrencyStore((s) => s.currency);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const activeCurrency: CurrencyCode = currencyProp ?? (mounted ? storeCurrency : "INR");
  const hasDiscount = compareAtPaise !== undefined && compareAtPaise > paise;
  const discountPercent = hasDiscount
    ? Math.round(((compareAtPaise - paise) / compareAtPaise) * 100)
    : 0;

  return (
    <div className={cn("inline-flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1", className)}>
      <span
        className={cn(
          "font-sans font-semibold tabular-nums text-brand-green",
          size === "sm" && "text-sm",
          size === "md" && "text-base",
          size === "lg" && "text-2xl"
        )}
      >
        {formatMoney(paise, activeCurrency)}
      </span>
      {hasDiscount && (
        <>
          <span className="text-xs tabular-nums text-brand-muted line-through">
            {formatMoney(compareAtPaise, activeCurrency)}
          </span>
          {discountPercent > 0 && (
            <span className="whitespace-nowrap rounded-pill bg-brand-gold/25 px-2.5 py-0.5 text-[11px] font-semibold text-brand-text">
              Save {discountPercent}%
            </span>
          )}
        </>
      )}
    </div>
  );
}
