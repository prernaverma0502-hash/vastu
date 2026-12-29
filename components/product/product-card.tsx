"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils/cn";
import type { ProductSummary } from "@/lib/types/catalog";
import { TRADITION_META } from "@/lib/types/tradition";
import { productImage } from "@/lib/images";
import { formatMoney, type CurrencyCode } from "@/lib/utils/money";
import { useCurrencyStore } from "@/lib/stores/currency-store";
import { useCartStore } from "@/lib/stores/cart-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import { Skeleton } from "@/components/ui/skeleton";

interface ProductCardProps {
  product: ProductSummary;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const router = useRouter();
  const storeCurrency = useCurrencyStore((s) => s.currency);
  const addItem = useCartStore((s) => s.addItem);
  const { toggle, has } = useWishlistStore();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const activeCurrency: CurrencyCode = mounted ? storeCurrency : "INR";
  const wishlisted = mounted ? has(product.id) : false;

  const resolvedPrimary = productImage(product, 0);
  const resolvedSecondary = product.images?.[1] ? productImage(product, 1) : resolvedPrimary;
  const primaryImage = { url: resolvedPrimary.src, alt: resolvedPrimary.alt };
  const secondaryImage =
    resolvedSecondary.src !== resolvedPrimary.src
      ? { url: resolvedSecondary.src, alt: resolvedSecondary.alt }
      : undefined;
  const traditionMeta = TRADITION_META[product.tradition];

  const hasDiscount =
    product.compareAtPaise !== undefined && product.compareAtPaise > product.pricePaise;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.compareAtPaise! - product.pricePaise) / product.compareAtPaise!) * 100
      )
    : 0;

  const buildCartInput = () => ({
    id: product.id,
    type: "PRODUCT" as const,
    slug: product.slug,
    name: product.name,
    pricePaise: product.pricePaise,
    image: primaryImage.url,
  });

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!product.inStock) return;
    addItem(buildCartInput(), 1, { openDrawer: true });
    toast.success("Added to cart", {
      description: product.name,
    });
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!product.inStock) return;
    addItem(buildCartInput(), 1, { openDrawer: false });
    router.push("/checkout");
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    const added = toggle(product.id);
    toast.success(added ? "Saved to wishlist" : "Removed from wishlist", {
      description: product.name,
    });
  };

  const topBadge = product.isBestseller
    ? { label: "Bestseller", cls: "bg-brand-green text-white" }
    : product.badges?.[0]
    ? { label: product.badges[0], cls: "bg-brand-green-light text-white" }
    : discountPercent >= 15
    ? { label: `${discountPercent}% OFF`, cls: "bg-brand-gold text-brand-text" }
    : null;

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-surface shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-gold/70 hover:shadow-soft-lg",
        className
      )}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-brand-ivory">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <Image
            src={primaryImage.url}
            alt={primaryImage.alt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={cn(
              "object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]",
              secondaryImage ? "hover-swap-primary" : ""
            )}
          />
          {secondaryImage && (
            <Image
              src={secondaryImage.url}
              alt={secondaryImage.alt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="hover-swap-secondary object-cover opacity-0 transition-opacity duration-500"
            />
          )}
        </Link>

        {/* Top-left Badge */}
        {topBadge && (
          <span
            className={cn(
              "pointer-events-none absolute left-2.5 top-2.5 rounded-md px-2.5 py-0.5 text-[11px] font-semibold tracking-wide shadow-sm",
              topBadge.cls
            )}
          >
            {topBadge.label}
          </span>
        )}

        {/* Top-right Wishlist */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={cn(
            "absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border bg-white/95 shadow-sm transition-all hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green",
            wishlisted
              ? "border-brand-green text-brand-green"
              : "border-brand-border text-brand-muted hover:text-brand-green"
          )}
        >
          <Heart className={cn("h-4 w-4", wishlisted && "fill-brand-green")} />
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 font-medium text-brand-muted">
              <span aria-hidden>{traditionMeta.symbol}</span>
              {traditionMeta.label}
            </span>
            <span
              className={cn(
                "font-medium",
                product.inStock ? "text-[#1E6B3A]" : "text-destructive"
              )}
            >
              {product.inStock ? "In Stock" : "Out of Stock"}
            </span>
          </div>

          <Link href={`/product/${product.slug}`} className="block">
            <h3 className="line-clamp-2 font-serif text-lg font-semibold leading-snug text-brand-text transition-colors group-hover:text-brand-green">
              {product.name}
            </h3>
          </Link>

          <div className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-brand-gold text-brand-gold" />
            <span className="text-xs font-semibold text-brand-text">
              {product.rating.toFixed(1)}
            </span>
            <span className="text-xs text-brand-muted">({product.reviewCount} reviews)</span>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-sans text-xl font-bold tabular-nums text-brand-green-dark">
              {formatMoney(product.pricePaise, activeCurrency)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-xs tabular-nums text-brand-muted line-through">
                  {formatMoney(product.compareAtPaise!, activeCurrency)}
                </span>
                {discountPercent > 0 && (
                  <span className="rounded bg-brand-gold/25 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-text">
                    {discountPercent}% OFF
                  </span>
                )}
              </>
            )}
          </div>

          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-2.5">
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={!product.inStock}
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-brand-border bg-brand-surface px-2 text-[11px] font-medium text-brand-text transition-colors hover:border-brand-green hover:bg-brand-ivory disabled:cursor-not-allowed disabled:opacity-50 sm:h-10 sm:px-3 sm:text-xs"
            >
              <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
              <span className="whitespace-nowrap">Add to Cart</span>
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={!product.inStock}
              className="inline-flex h-8 items-center justify-center rounded-lg bg-brand-gold px-2 text-[11px] font-semibold text-brand-text shadow-sm transition-colors hover:bg-brand-gold-light disabled:cursor-not-allowed disabled:opacity-50 sm:h-10 sm:px-3 sm:text-xs"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-surface shadow-soft">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-6 w-32" />
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Skeleton className="h-9 w-full rounded-lg" />
          <Skeleton className="h-9 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}
