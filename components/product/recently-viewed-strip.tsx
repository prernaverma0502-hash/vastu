"use client";

import * as React from "react";
import type { ProductSummary } from "@/lib/types/catalog";
import { getProductsBySlugs } from "@/lib/data/products";
import { useRecentlyViewedStore } from "@/lib/stores/recently-viewed-store";
import { SectionHeading } from "@/components/common/section-heading";
import { ProductCard } from "@/components/product/product-card";

interface RecentlyViewedStripProps {
  currentSlug: string;
}

export function RecentlyViewedStrip({ currentSlug }: RecentlyViewedStripProps) {
  const slugs = useRecentlyViewedStore((s) => s.slugs);
  const [items, setItems] = React.useState<ProductSummary[]>([]);

  React.useEffect(() => {
    const others = slugs.filter((s) => s !== currentSlug).slice(0, 4);
    if (others.length === 0) {
      setItems([]);
      return;
    }
    let active = true;
    getProductsBySlugs(others).then((res) => {
      if (active) setItems(res);
    });
    return () => {
      active = false;
    };
  }, [slugs, currentSlug]);

  if (items.length === 0) return null;

  return (
    <section className="space-y-6 border-t border-brand-border pt-12">
      <SectionHeading eyebrow="Your History" title="Recently Viewed" />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
