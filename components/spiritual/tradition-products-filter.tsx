"use client";

import * as React from "react";
import Link from "next/link";
import type { ProductSummary } from "@/lib/types/catalog";
import { cn } from "@/lib/utils/cn";
import { ProductCard } from "@/components/product/product-card";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";

interface TraditionProductsFilterProps {
  products: ProductSummary[];
  traditionName: string;
  traditionSlug: string;
}

export function TraditionProductsFilter({
  products,
  traditionName,
  traditionSlug,
}: TraditionProductsFilterProps) {
  const [selectedCategory, setSelectedCategory] = React.useState<string>("all");

  const categories = React.useMemo(
    () => Array.from(new Set(products.map((p) => p.category))).sort(),
    [products]
  );

  const visibleProducts =
    selectedCategory === "all"
      ? products
      : products.filter((p) => p.category === selectedCategory);

  if (products.length === 0) {
    return (
      <EmptyState
        title={`New ${traditionName} pieces arriving soon`}
        description="Meanwhile, build a custom tradition-safe kit combining your intention with universal wellness essentials."
        action={
          <Button asChild variant="primary">
            <Link href={`/kit-builder?tradition=${traditionSlug}`}>
              Build a {traditionName} Kit
            </Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      {categories.length > 1 && (
        <div
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
          role="tablist"
          aria-label={`${traditionName} categories`}
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === "all"}
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "min-h-[44px] shrink-0 rounded-pill border px-4 py-2 text-xs font-medium transition-colors",
              selectedCategory === "all"
                ? "border-brand-green bg-brand-green text-brand-bg"
                : "border-brand-border bg-brand-surface text-brand-text hover:border-brand-gold"
            )}
          >
            All ({products.length})
          </button>
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "min-h-[44px] shrink-0 rounded-pill border px-4 py-2 text-xs font-medium transition-colors",
                  active
                    ? "border-brand-green bg-brand-green text-brand-bg"
                    : "border-brand-border bg-brand-surface text-brand-text hover:border-brand-gold"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        {visibleProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
