"use client";

import * as React from "react";
import { RefreshCw, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { SUPPORTED_CURRENCIES, type CurrencyCode } from "@/lib/utils/money";
import { useCurrencyStore } from "@/lib/stores/currency-store";
import { Container } from "@/components/common/container";

interface PromoStripProps {
  promoText?: string;
}

export function PromoStrip({ promoText }: PromoStripProps) {
  const { currency, setCurrency } = useCurrencyStore();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="border-b border-white/10 bg-brand-green-dark text-brand-cream/90">
      <Container className="flex min-h-[22px] items-center justify-between gap-3 py-0.5 text-[10.5px]">
        <div className="flex items-center gap-3 overflow-x-auto whitespace-nowrap">
          <span className="inline-flex items-center gap-1 font-medium text-brand-gold-light">
            <Sparkles className="h-2.5 w-2.5 shrink-0" aria-hidden />
            {promoText ? promoText : "Free Shipping in India over ₹1,499"}
          </span>
          <span className="hidden text-brand-gold/50 md:inline" aria-hidden>•</span>
          <span className="hidden items-center gap-1 text-brand-cream/85 md:inline-flex">
            <RefreshCw className="h-2.5 w-2.5 shrink-0 text-brand-gold" aria-hidden />
            7-Day Easy Returns
          </span>
          <span className="hidden text-brand-gold/50 lg:inline" aria-hidden>•</span>
          <span className="hidden items-center gap-1 text-brand-cream/85 lg:inline-flex">
            <ShieldCheck className="h-2.5 w-2.5 shrink-0 text-brand-gold" aria-hidden />
            Authentic &amp; Blessed Products
          </span>
          <span className="hidden text-brand-gold/50 xl:inline" aria-hidden>•</span>
          <span className="hidden items-center gap-1 text-brand-cream/85 xl:inline-flex">
            <UserCheck className="h-2.5 w-2.5 shrink-0 text-brand-gold" aria-hidden />
            Expert Vastu Guidance
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <label className="sr-only" htmlFor="promo-currency-select">
            Select currency
          </label>
          <select
            id="promo-currency-select"
            value={mounted ? currency : "INR"}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="h-5 cursor-pointer rounded border border-white/15 bg-brand-green px-1.5 text-[10px] font-medium text-brand-cream outline-none focus:ring-1 focus:ring-brand-gold"
          >
            {SUPPORTED_CURRENCIES.map((code) => (
              <option key={code} value={code} className="bg-brand-surface text-brand-text">
                {code}
              </option>
            ))}
          </select>
        </div>
      </Container>
    </div>
  );
}
