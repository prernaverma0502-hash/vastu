"use client";

import * as React from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import type { ProductSummary } from "@/lib/types/catalog";
import { getProductsByIds } from "@/lib/data/products";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { ProductCard, ProductCardSkeleton } from "@/components/product/product-card";

export function WishlistClient() {
  const productIds = useWishlistStore((s) => s.productIds);
  const [mounted, setMounted] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [items, setItems] = React.useState<ProductSummary[]>([]);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (!mounted) return;
    if (productIds.length === 0) {
      setItems([]);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    getProductsByIds(productIds).then((res) => {
      if (active) {
        setItems(res);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [mounted, productIds]);

  if (!mounted || loading) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<Heart className="h-5 w-5" />}
        title="Your wishlist is empty"
        description="Tap the heart icon on any product to save it here for later — no sign-in required."
        action={
          <Button asChild variant="primary">
            <Link href="/shop">Explore Shop</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
