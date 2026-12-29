"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Heart, Package, ShoppingCart, Star } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils/cn";
import type { PackageSummary } from "@/lib/types/catalog";
import { packageImage } from "@/lib/images";
import { formatMoney, type CurrencyCode } from "@/lib/utils/money";
import { useCurrencyStore } from "@/lib/stores/currency-store";
import { useCartStore } from "@/lib/stores/cart-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import { useInventoryStore } from "@/lib/stores/inventory-store";
import type { ManagedPackage } from "@/lib/stores/packages-store";

export interface PackageRatingMeta {
  rating: number;
  reviewCount: number;
}

/** Deterministic rating & review count per package until backed by live package reviews. */
export function getPackageRating(pkg: PackageSummary): PackageRatingMeta {
  const ratings = [4.9, 4.8, 4.7, 4.9, 4.8, 4.7, 4.8, 4.6, 4.9, 4.8];
  const reviews = [326, 289, 194, 412, 168, 148, 215, 132, 274, 203];
  const idx = pkg.number % ratings.length;
  return {
    rating: ratings[idx] ?? 4.8,
    reviewCount: reviews[idx] ?? 180,
  };
}

function getPackageBadge(pkg: PackageSummary, discountPercent: number): {
  label: string;
  className: string;
} | null {
  const managed = pkg as Partial<ManagedPackage>;
  if (managed.badge === "NONE") return null;
  if (managed.badge === "BESTSELLER" || pkg.isBestseller) {
    return {
      label: "Bestseller",
      className: "bg-brand-green text-white",
    };
  }
  if (managed.badge === "LIMITED_OFFER" || (!managed.badge && discountPercent >= 21)) {
    return {
      label: "Limited Offer",
      className: "bg-brand-green-dark text-white",
    };
  }
  if (managed.badge === "NEW_ARRIVAL" || (!managed.badge && pkg.number >= 90)) {
    return {
      label: "New Arrival",
      className: "bg-brand-gold text-brand-text",
    };
  }
  return {
    label: "Popular",
    className: "bg-brand-green-light text-white",
  };
}

interface PackagesGridCardProps {
  pkg: PackageSummary;
  className?: string;
  showBuyNow?: boolean;
}

export function PackagesGridCard({
  pkg,
  className,
  showBuyNow = true,
}: PackagesGridCardProps) {
  const router = useRouter();
  const storeCurrency = useCurrencyStore((s) => s.currency);
  const addItem = useCartStore((s) => s.addItem);
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const getMaxPackageStock = useInventoryStore((s) => s.getMaxPackageStock);
  const byProductId = useInventoryStore((s) => s.byProductId);

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const activeCurrency: CurrencyCode = mounted ? storeCurrency : "INR";
  const isWishlisted = mounted && wishlistIds.includes(pkg.id);

  const managed = pkg as Partial<ManagedPackage>;
  const availableStock = React.useMemo(() => {
    if (!mounted || !managed.items?.length) return 10;
    const compMax = getMaxPackageStock(managed.items);
    return managed.stockLimit !== null && managed.stockLimit !== undefined
      ? Math.min(compMax, managed.stockLimit)
      : compMax;
  }, [byProductId, getMaxPackageStock, managed.items, managed.stockLimit, mounted]);
  const inStock = availableStock > 0;

  const img = packageImage(pkg);
  const [imgSrc, setImgSrc] = React.useState(img.src);
  React.useEffect(() => {
    setImgSrc(img.src);
  }, [img.src]);
  const { rating, reviewCount } = getPackageRating(pkg);
  const hasDiscount = pkg.compareAtPaise > pkg.pricePaise;
  const discountPercent = hasDiscount
    ? Math.round(((pkg.compareAtPaise - pkg.pricePaise) / pkg.compareAtPaise) * 100)
    : 0;
  const badge = getPackageBadge(pkg, discountPercent);

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(pkg.id);
    toast.success(added ? "Saved to wishlist" : "Removed from wishlist", {
      description: pkg.name,
    });
  };

  const buildCartInput = () => ({
    id: pkg.id,
    type: "PACKAGE" as const,
    slug: pkg.slug,
    name: `#${String(pkg.number).padStart(2, "0")} ${pkg.name}`,
    boxType: pkg.boxTypes[0] ?? ("STANDARD" as const),
    pricePaise: pkg.pricePaise,
    image: pkg.image.url,
  });

  const handleAddToCart = () => {
    addItem(buildCartInput(), 1, { openDrawer: true });
    toast.success("Package added to cart", {
      description: pkg.name,
    });
  };

  const handleBuyNow = () => {
    addItem(buildCartInput(), 1, { openDrawer: false });
    router.push("/checkout");
  };

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-surface shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-gold/70 hover:shadow-soft-lg",
        className
      )}
    >
      {/* Product Image */}
      <div
        className={cn(
          "relative w-full overflow-hidden bg-brand-ivory",
          imgSrc.includes("/posters/") ? "aspect-[2/3]" : "aspect-[4/3]"
        )}
      >
        <Link href={`/packages/${pkg.slug}`} className="block h-full w-full">
          <Image
            src={imgSrc}
            alt={img.alt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            onError={() => {
              if (imgSrc !== "/images/packages/curated-gift-packages.webp") {
                setImgSrc("/images/packages/curated-gift-packages.webp");
              }
            }}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </Link>

        {/* Top-left badge */}
        {badge && (
          <span
            className={cn(
              "pointer-events-none absolute left-2.5 top-2.5 rounded-md px-2.5 py-0.5 text-[11px] font-semibold tracking-wide shadow-sm",
              badge.className
            )}
          >
            {badge.label}
          </span>
        )}

        {/* Top-right wishlist button */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={isWishlisted ? `Remove ${pkg.name} from wishlist` : `Save ${pkg.name} to wishlist`}
          aria-pressed={isWishlisted}
          className={cn(
            "absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border bg-white/95 shadow-sm transition-all hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green",
            isWishlisted
              ? "border-brand-green text-brand-green"
              : "border-brand-border text-brand-muted hover:text-brand-green"
          )}
        >
          <Heart className={cn("h-4 w-4", isWishlisted && "fill-brand-green")} />
        </button>
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col justify-between gap-3.5 p-4 sm:p-5">
        <div className="space-y-2">
          <Link href={`/packages/${pkg.slug}`} className="block">
            <h3 className="line-clamp-2 font-serif text-lg font-semibold leading-snug text-brand-text transition-colors group-hover:text-brand-green">
              {pkg.name}
            </h3>
          </Link>

          <div className="flex items-center justify-between gap-1.5 text-xs text-brand-muted">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <Package className="h-3.5 w-3.5 shrink-0 text-brand-gold-dark" />
              <span className="shrink-0">{pkg.itemCount} Items</span>
              <span aria-hidden className="text-brand-border">•</span>
              <span className="truncate">{pkg.collection}</span>
            </span>
            <span
              className={cn(
                "shrink-0 text-[11px] font-semibold",
                inStock ? "text-[#1E6B3A]" : "text-destructive"
              )}
            >
              {inStock ? "In Stock" : "Out of Stock"}
            </span>
          </div>

          <div
            className="flex items-center gap-1"
            aria-label={`Rated ${rating.toFixed(1)} out of 5 from ${reviewCount} reviews`}
          >
            <Star className="h-3.5 w-3.5 fill-brand-gold text-brand-gold" />
            <span className="text-xs font-semibold text-brand-text">{rating.toFixed(1)}</span>
            <span className="text-xs text-brand-muted">({reviewCount} reviews)</span>
          </div>
        </div>

        {/* Pricing + Actions */}
        <div className="space-y-3 pt-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-sans text-xl font-bold tabular-nums text-brand-green-dark">
              {formatMoney(pkg.pricePaise, activeCurrency)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-xs tabular-nums text-brand-muted line-through">
                  {formatMoney(pkg.compareAtPaise, activeCurrency)}
                </span>
                {discountPercent > 0 && (
                  <span className="rounded bg-brand-gold/25 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-text">
                    {discountPercent}% OFF
                  </span>
                )}
              </>
            )}
          </div>

          <div className={cn("grid gap-1.5 sm:gap-2.5", showBuyNow ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1")}>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!inStock}
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-brand-border bg-brand-surface px-2 text-[11px] font-medium text-brand-text transition-colors hover:border-brand-green hover:bg-brand-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green disabled:cursor-not-allowed disabled:opacity-50 sm:h-10 sm:px-3 sm:text-xs"
            >
              <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
              <span className="whitespace-nowrap">Add to Cart</span>
            </button>
            {showBuyNow && (
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!inStock}
                className="inline-flex h-8 items-center justify-center rounded-lg bg-brand-green px-2 text-[11px] font-semibold text-white shadow-sm transition-colors hover:bg-brand-green-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold disabled:cursor-not-allowed disabled:opacity-50 sm:h-10 sm:px-3 sm:text-xs"
              >
                Buy Now
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
