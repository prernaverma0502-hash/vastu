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

export const PackagesGridCard = React.memo(function PackagesGridCard({
  pkg,
  className,
  showBuyNow = true,
}: PackagesGridCardProps) {
  const router = useRouter();
  const storeCurrency = useCurrencyStore((s) => s.currency);
  const addItem = useCartStore((s) => s.addItem);
  const isWishlistedStore = useWishlistStore((s) => s.productIds.includes(pkg.id));
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const getMaxPackageStock = useInventoryStore((s) => s.getMaxPackageStock);
  const byProductId = useInventoryStore((s) => s.byProductId);

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const activeCurrency: CurrencyCode = mounted ? storeCurrency : "INR";
  const isWishlisted = mounted && isWishlistedStore;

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
        "group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-surface shadow-soft transition-[transform,border-color,box-shadow] duration-300 ease-luxury hover:-translate-y-0.5 hover:border-brand-gold/70 hover:shadow-warm-hover",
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
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 p-3.5 sm:p-4">
        <div className="min-w-0 space-y-1.5">
          <Link href={`/packages/${pkg.slug}`} className="block">
            <h3 className="line-clamp-2 min-h-[2.45em] font-serif text-[17px] font-semibold leading-[1.24] text-[#2B0C14] transition-colors group-hover:text-brand-green">
              {pkg.name}
            </h3>
          </Link>

          <div className="flex items-center justify-between gap-1.5 text-xs text-brand-muted">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <Package className="h-3.5 w-3.5 shrink-0 text-brand-gold-dark" />
              <span className="shrink-0 font-medium text-[#2B181C]">{pkg.itemCount} Items</span>
              <span aria-hidden className="text-brand-border">•</span>
              <span className="truncate">{pkg.collection}</span>
            </span>
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold leading-none",
                inStock
                  ? "border-[#BFE2CC] bg-[#E7F4EC] text-[#155E31]"
                  : "border-[#F2C6C6] bg-[#FBEAEA] text-[#9E2424]"
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  inStock ? "bg-[#1E7A42]" : "bg-[#C43434]"
                )}
              />
              {inStock ? "In Stock" : "Out of Stock"}
            </span>
          </div>

          <div
            className="flex items-center gap-1"
            aria-label={`Rated ${rating.toFixed(1)} out of 5 from ${reviewCount} reviews`}
          >
            <Star className="h-3.5 w-3.5 fill-brand-gold text-brand-gold" />
            <span className="text-xs font-bold tabular-nums text-[#2B0C14]">{rating.toFixed(1)}</span>
            <span className="text-xs text-[#6E4D54]">({reviewCount} reviews)</span>
          </div>
        </div>

        {/* Pricing + Actions */}
        <div className="mt-auto space-y-2.5 border-t border-brand-border/60 pt-2.5">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-sans text-[21px] font-bold leading-none tracking-tight tabular-nums text-[#440515]">
              {formatMoney(pkg.pricePaise, activeCurrency)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-xs font-normal tabular-nums text-[#7A5D63] line-through">
                  {formatMoney(pkg.compareAtPaise, activeCurrency)}
                </span>
                {discountPercent > 0 && (
                  <span className="whitespace-nowrap rounded-md bg-brand-gold/30 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#440515]">
                    {discountPercent}% OFF
                  </span>
                )}
              </>
            )}
          </div>

          <div
            className={cn(
              "grid gap-2",
              showBuyNow ? "grid-cols-[repeat(auto-fit,minmax(106px,1fr))]" : "grid-cols-1"
            )}
          >
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!inStock}
              className="inline-flex h-9 min-w-0 items-center justify-center gap-1.5 rounded-xl border border-brand-green/35 bg-white px-2.5 text-xs font-semibold text-[#2B0C14] transition-colors hover:border-brand-green hover:bg-brand-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ShoppingCart className="h-3.5 w-3.5 shrink-0 text-brand-green" />
              <span className="truncate">Add to Cart</span>
            </button>
            {showBuyNow && (
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!inStock}
                className="inline-flex h-9 min-w-0 items-center justify-center rounded-xl bg-brand-green px-2.5 text-xs font-semibold text-[#FFFBF4] shadow-sm transition-colors hover:bg-brand-green-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span className="truncate">Buy Now</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
});
